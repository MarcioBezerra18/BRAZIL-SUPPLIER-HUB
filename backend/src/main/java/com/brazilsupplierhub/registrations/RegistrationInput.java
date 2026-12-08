package com.brazilsupplierhub.registrations;

import jakarta.validation.constraints.*;

public record RegistrationInput(
    @NotBlank @Size(max = 160) String name,
    @NotBlank @Size(min = 20, max = 3000) String description,
    @NotBlank @Size(max = 100) String city,
    @NotBlank @Pattern(regexp = "AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO") String state,
    @NotBlank @Pattern(regexp = "food|ingredients|crafts|beauty") String category,
    @NotBlank @Email @Size(max = 200) String contactEmail
) {}
