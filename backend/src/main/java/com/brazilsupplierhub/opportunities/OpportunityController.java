package com.brazilsupplierhub.opportunities;

import com.brazilsupplierhub.catalog.CompanyRepository;
import com.brazilsupplierhub.catalog.ProductRepository;
import com.brazilsupplierhub.shared.Receipt;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/opportunities")
public class OpportunityController {
    private final RfqRepository rfqs;
    private final CompanyRepository companies;
    private final ProductRepository products;
    public OpportunityController(RfqRepository rfqs, CompanyRepository companies, ProductRepository products) { this.rfqs = rfqs; this.companies = companies; this.products = products; }

    @GetMapping @Transactional(readOnly = true)
    public List<RfqView> list() {
        // Only demo summaries are public. Submitted requests and their contact details remain private.
        return rfqs.findByStatusAndDemoTrueAndDeadlineAfterOrderByDeadlineAsc("PUBLISHED", LocalDate.now()).stream().map(RfqView::of).toList();
    }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) @Transactional
    public Receipt create(@Valid @RequestBody RfqInput input) {
        if (input.supplierId() != null && companies.findByStatusOrderByNameAsc("ACTIVE").stream().noneMatch(c -> c.getId().equals(input.supplierId()))) {
            throw new IllegalArgumentException("Fornecedor indisponível.");
        }
        if (input.productId() != null) {
            var product = products.findPublicById(input.productId()).orElseThrow(() -> new IllegalArgumentException("Produto indisponível."));
            if (input.supplierId() == null || !product.getCompany().getId().equals(input.supplierId())) {
                throw new IllegalArgumentException("O produto não pertence ao fornecedor informado.");
            }
            if (!product.getCategory().equals(input.category())) throw new IllegalArgumentException("A categoria deve corresponder ao produto selecionado.");
        }
        Rfq rfq = rfqs.save(new Rfq(input));
        return new Receipt(rfq.getId(), rfq.getStatus());
    }
    public record RfqView(UUID id, String title, String category, String destination, BigDecimal quantity, String unit, LocalDate deadline, boolean demo) {
        static RfqView of(Rfq rfq) { return new RfqView(rfq.getId(), rfq.getTitle(), rfq.getCategory(), rfq.getDestination(), rfq.getQuantity(), rfq.getUnit(), rfq.getDeadline(), rfq.isDemo()); }
    }
}
