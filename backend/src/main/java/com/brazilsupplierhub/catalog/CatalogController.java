package com.brazilsupplierhub.catalog;

import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/catalog")
@Transactional(readOnly = true)
public class CatalogController {
    private final CompanyRepository companies;
    private final ProductRepository products;
    public CatalogController(CompanyRepository companies, ProductRepository products) { this.companies = companies; this.products = products; }

    @GetMapping("/companies")
    public List<CompanyView> companies() { return companies.findByStatusOrderByNameAsc("ACTIVE").stream().map(CompanyView::of).toList(); }
    @GetMapping("/products")
    public List<ProductView> products() { return products.findPublicProducts().stream().map(ProductView::of).toList(); }

    public record CompanyView(UUID id, String name, String description, String city, String state, String category, boolean demo) {
        public static CompanyView of(Company c) { return new CompanyView(c.getId(), c.getName(), c.getDescription(), c.getCity(), c.getState(), c.getCategory(), c.isDemo()); }
    }
    public record ProductView(UUID id, String name, String description, String category, String image, String unit, BigDecimal minimumOrder, CompanyView company) {
        static ProductView of(Product p) { return new ProductView(p.getId(), p.getName(), p.getDescription(), p.getCategory(), p.getImage(), p.getUnit(), p.getMinimumOrder(), CompanyView.of(p.getCompany())); }
    }
}
