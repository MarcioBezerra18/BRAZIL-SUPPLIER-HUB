package com.brazilsupplierhub.opportunities;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Locale;
import java.util.UUID;

@Entity
@Table(name = "rfqs")
public class Rfq {
    @Id private UUID id;
    @Column(nullable = false, length = 160) private String title;
    @Column(nullable = false, length = 3000) private String description;
    @Column(nullable = false, length = 30) private String category;
    @Column(nullable = false, length = 100) private String destination;
    @Column(nullable = false, precision = 15, scale = 3) private BigDecimal quantity;
    @Column(nullable = false, length = 10) private String unit;
    @Column(nullable = false) private LocalDate deadline;
    @Column(nullable = false, length = 160) private String companyName;
    @Column(nullable = false, length = 200) private String contactEmail;
    private UUID supplierId;
    private UUID productId;
    @Column(nullable = false, length = 30) private String status;
    @Column(nullable = false) private boolean demo;
    @Column(nullable = false) private Instant createdAt;
    protected Rfq() {}
    public Rfq(RfqInput input) {
        id = UUID.randomUUID(); title = input.title().trim(); description = input.description().trim();
        category = input.category(); destination = input.destination().trim(); quantity = input.quantity();
        unit = input.unit(); deadline = input.deadline(); companyName = input.companyName().trim();
        contactEmail = input.contactEmail().trim().toLowerCase(Locale.ROOT); supplierId = input.supplierId(); productId = input.productId();
        status = "PENDING_REVIEW"; demo = false; createdAt = Instant.now();
    }
    public static Rfq demo(String title, String category, String destination, int quantity, String unit) {
        Rfq rfq = new Rfq(new RfqInput(title, "Solicitação fictícia para demonstração do piloto.", category, destination, BigDecimal.valueOf(quantity), unit, LocalDate.now().plusDays(30), "Comprador de exemplo", "demo@example.invalid", null, null));
        rfq.demo = true; rfq.status = "PUBLISHED"; return rfq;
    }
    public UUID getId() { return id; }
    public String getTitle() { return title; }
    public String getCategory() { return category; }
    public String getDestination() { return destination; }
    public BigDecimal getQuantity() { return quantity; }
    public String getUnit() { return unit; }
    public LocalDate getDeadline() { return deadline; }
    public String getStatus() { return status; }
    public boolean isDemo() { return demo; }
}
