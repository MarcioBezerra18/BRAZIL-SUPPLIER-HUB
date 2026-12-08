package com.brazilsupplierhub.catalog;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "companies")
public class Company {
    @Id private UUID id;
    @Column(nullable = false, length = 160) private String name;
    @Column(nullable = false, length = 3000) private String description;
    @Column(nullable = false, length = 100) private String city;
    @Column(nullable = false, length = 2) private String state;
    @Column(nullable = false, length = 30) private String category;
    @Column(nullable = false, length = 30) private String status;
    @Column(nullable = false) private boolean demo;

    protected Company() {}
    public Company(String name, String description, String city, String state, String category) {
        this.id = UUID.randomUUID(); this.name = name; this.description = description;
        this.city = city; this.state = state; this.category = category; this.status = "ACTIVE"; this.demo = true;
    }
    public UUID getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getCity() { return city; }
    public String getState() { return state; }
    public String getCategory() { return category; }
    public boolean isDemo() { return demo; }
}
