package com.brazilsupplierhub;

import com.brazilsupplierhub.opportunities.RfqRepository;
import com.brazilsupplierhub.registrations.RegistrationRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:pilot-test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1", "app.seed-demo=true"})
@AutoConfigureMockMvc
@Transactional
class PilotApiTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired RfqRepository rfqs;
    @Autowired RegistrationRepository registrations;

    @Test void catalogContainsOnlyPublicData() throws Exception {
        mvc.perform(get("/api/catalog/products"))
            .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(6)))
            .andExpect(jsonPath("$[0].company.demo").value(true))
            .andExpect(jsonPath("$[0].company.contactEmail").doesNotExist());
    }
    @Test void registrationPersistsButDoesNotPublish() throws Exception {
        long before = registrations.count();
        String response = mvc.perform(post("/api/registrations").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of(
            "name", "Fornecedor teste", "description", "Uma empresa de teste para validar o cadastro.", "city", "Macapá", "state", "AP", "category", "food", "contactEmail", "supplier@example.invalid"
        )))).andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("PENDING_REVIEW")).andReturn().getResponse().getContentAsString();
        assertThat(registrations.count()).isEqualTo(before + 1);
        assertThat(registrations.existsById(UUID.fromString(json.readTree(response).get("id").asText()))).isTrue();
        mvc.perform(get("/api/catalog/companies")).andExpect(jsonPath("$[*].name", not(hasItem("Fornecedor teste"))));
        mvc.perform(get("/api/registrations")).andExpect(status().isMethodNotAllowed());
    }
    @Test void quotationPersistsAndDoesNotExposeContactOrUnreviewedRequest() throws Exception {
        var input = validRfq();
        String response = mvc.perform(post("/api/opportunities").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(input)))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("PENDING_REVIEW"))
            .andReturn().getResponse().getContentAsString();
        assertThat(rfqs.existsById(UUID.fromString(json.readTree(response).get("id").asText()))).isTrue();
        mvc.perform(get("/api/opportunities")).andExpect(status().isOk())
            .andExpect(jsonPath("$[*].contactEmail").isEmpty()).andExpect(jsonPath("$[*].title", not(hasItem("Cotação privada de teste"))));
    }
    @Test void rejectsInvalidQuantitiesAndPastDeadlines() throws Exception {
        var input = validRfq(); input.put("quantity", 0); input.put("deadline", LocalDate.now().minusDays(1).toString());
        mvc.perform(post("/api/opportunities").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(input)))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields", hasItems("quantity", "deadline")));
    }
    @Test void rejectsMismatchedProductAndSupplier() throws Exception {
        var catalog = json.readTree(mvc.perform(get("/api/catalog/products")).andReturn().getResponse().getContentAsString());
        var first = catalog.get(0);
        var other = catalog.findValues("company").stream().filter(c -> !c.get("id").equals(first.get("company").get("id"))).findFirst().orElseThrow();
        var input = validRfq(); input.put("productId", first.get("id").asText()); input.put("supplierId", other.get("id").asText());
        mvc.perform(post("/api/opportunities").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(input))).andExpect(status().isBadRequest());
    }
    @Test void rejectsRequestsFromExternalOrigins() throws Exception {
        mvc.perform(post("/api/opportunities").header("Origin", "https://external.example").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(validRfq())))
            .andExpect(status().isForbidden());
    }
    @Test void rejectsUnsupportedCategoryAndInvalidEmail() throws Exception {
        mvc.perform(post("/api/registrations").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of(
            "name", "Fornecedor", "description", "Descrição suficientemente longa para o teste.", "city", "Belém", "state", "XX", "category", "unknown", "contactEmail", "invalid"
        )))).andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields", hasItems("state", "category", "contactEmail")));
    }
    private Map<String, Object> validRfq() {
        return new java.util.HashMap<>(Map.of("title", "Cotação privada de teste", "description", "Precisamos de um lote com especificações para teste.", "category", "food", "destination", "Portugal", "quantity", 100, "unit", "kg", "deadline", LocalDate.now().plusDays(10).toString(), "companyName", "Comprador teste", "contactEmail", "buyer@example.invalid"));
    }
}
