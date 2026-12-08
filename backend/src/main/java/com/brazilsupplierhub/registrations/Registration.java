package com.brazilsupplierhub.registrations;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

@Entity
@Table(name = "registrations")
public class Registration {
    @Id private UUID id;
    @Column(nullable = false, length = 160) private String name;
    @Column(nullable = false, length = 3000) private String description;
    @Column(nullable = false, length = 100) private String city;
    @Column(nullable = false, length = 2) private String state;
    @Column(nullable = false, length = 30) private String category;
    @Column(nullable = false, length = 200) private String contactEmail;
    @Column(nullable = false, length = 30) private String status;
    @Column(nullable = false) private Instant createdAt;
    protected Registration() {}
    public Registration(RegistrationInput input) {
        id = UUID.randomUUID(); name = input.name().trim(); description = input.description().trim();
        city = input.city().trim(); state = input.state(); category = input.category();
        contactEmail = input.contactEmail().trim().toLowerCase(Locale.ROOT); status = "PENDING_REVIEW"; createdAt = Instant.now();
    }
    public UUID getId() { return id; }
    public String getStatus() { return status; }
}
