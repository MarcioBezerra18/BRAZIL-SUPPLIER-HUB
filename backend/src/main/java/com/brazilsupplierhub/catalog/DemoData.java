package com.brazilsupplierhub.catalog;

import com.brazilsupplierhub.opportunities.Rfq;
import com.brazilsupplierhub.opportunities.RfqRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.seed-demo", havingValue = "true")
public class DemoData implements CommandLineRunner {
    private final CompanyRepository companies;
    private final ProductRepository products;
    private final RfqRepository rfqs;
    public DemoData(CompanyRepository companies, ProductRepository products, RfqRepository rfqs) { this.companies = companies; this.products = products; this.rfqs = rfqs; }
    @Override @Transactional
    public void run(String... args) {
        if (companies.count() > 0) return;
        Company serra = companies.save(new Company("Serra & Grão", "Empresa fictícia de cafés brasileiros. Perfil criado exclusivamente para explorar a experiência de descoberta e cotação.", "Cacoal", "RO", "food"));
        Company floresta = companies.save(new Company("Origem da Floresta", "Fornecedor fictício de ingredientes de origem vegetal. Nenhuma certificação ou capacidade exportadora é atestada neste exemplo.", "Belém", "PA", "ingredients"));
        Company rio = companies.save(new Company("Rio & Raiz", "Cooperativa fictícia de alimentos regionais. Este catálogo ilustra informações comerciais e não representa uma oferta real.", "Macapá", "AP", "food"));
        Company tramas = companies.save(new Company("Tramas do Norte", "Ateliê fictício de peças artesanais e decoração. Perfil de demonstração, sem vínculo com uma empresa real.", "Manaus", "AM", "crafts"));
        Company botanic = companies.save(new Company("Botânica de Origem", "Empresa fictícia de ingredientes para cuidados pessoais. Informações demonstrativas, sem alegações de eficácia ou certificações.", "Ananindeua", "PA", "beauty"));
        products.saveAll(List.of(
            new Product(serra, "Café de origem amazônica", "Exemplo de apresentação de café em grãos. Torra, embalagem e especificações seriam confirmadas diretamente com o fornecedor em uma operação real.", "food", photo("photo-1559056199-641a0ac8b55e"), "kg", 60),
            new Product(floresta, "Cacau e derivados", "Exemplo de derivados de cacau para compradores profissionais. Composição, apresentação, origem e parâmetros de qualidade precisam de confirmação comercial.", "ingredients", photo("photo-1511381939415-e44015466834"), "kg", 100),
            new Product(rio, "Castanha-do-brasil", "Exemplo de castanhas destinadas a compradores profissionais. A disponibilidade e os requisitos sanitários devem ser avaliados em uma negociação real.", "food", "/products/brazil-nuts.svg", "kg", 50),
            new Product(rio, "Polpa de açaí", "Exemplo de apresentação de polpa de açaí. Concentração, cadeia de frio, embalagem e requisitos do destino seriam especificados na cotação.", "food", "/products/acai.svg", "kg", 200),
            new Product(tramas, "Cestaria em fibras naturais", "Exemplo de peças de cestaria para decoração. Dimensões, matéria-prima, acabamento e condições de fornecimento seriam detalhados por peça.", "crafts", "/products/basket.svg", "un", 20),
            new Product(botanic, "Óleo vegetal para formulações", "Exemplo de ingrediente vegetal para formulações. Composição, documentação técnica e adequação ao uso devem ser analisadas antes de qualquer compra.", "beauty", photo("photo-1608571423902-eed4a5ad8108"), "L", 25)
        ));
        rfqs.saveAll(List.of(Rfq.demo("Café em grãos para distribuição", "food", "Portugal", 500, "kg"), Rfq.demo("Ingredientes vegetais para formulação", "beauty", "Espanha", 100, "L"), Rfq.demo("Peças artesanais para decoração", "crafts", "Chile", 200, "un")));
    }
    private static String photo(String id) { return "https://images.unsplash.com/" + id + "?auto=format&fit=crop&w=800&q=80"; }
}
