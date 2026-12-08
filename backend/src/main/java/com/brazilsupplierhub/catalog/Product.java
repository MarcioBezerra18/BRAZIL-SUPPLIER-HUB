package com.brazilsupplierhub.catalog;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "products")
public class Product {
    @Id private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "company_id") private Company company;
    @Column(nullable = false, length = 160) private String name;
    @Column(nullable = false, length = 3000) private String description;
    @Column(nullable = false, length = 30) private String category;
    @Column(nullable = false, length = 1000) private String image;
    @Column(nullable = false, length = 10) private String unit;
    @Column(nullable = false, precision = 15, scale = 3) private BigDecimal minimumOrder;
    @Column(nullable = false, length = 30) private String status;

    protected Product() {}
    public Product(Company company, String name, String description, String category, String image, String unit, int minimumOrder) {
        this.id = UUID.randomUUID(); this.company = company; this.name = name; this.description = description;
        this.category = category; this.image = image; this.unit = unit; this.minimumOrder = BigDecimal.valueOf(minimumOrder); this.status = "PUBLISHED";
    }
    public UUID getId() { return id; }
    public Company getCompany() { return company; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public String getImage() { return image; }
    public String getUnit() { return unit; }
    public BigDecimal getMinimumOrder() { return minimumOrder; }
}
