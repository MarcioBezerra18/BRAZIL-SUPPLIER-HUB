package com.brazilsupplierhub.opportunities;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record RfqInput(
    @NotBlank @Size(max = 160) String title,
    @NotBlank @Size(min = 20, max = 3000) String description,
    @NotBlank @Pattern(regexp = "food|ingredients|crafts|beauty") String category,
    @NotBlank @Size(max = 100) String destination,
    @NotNull @DecimalMin("0.001") @DecimalMax("999999999") @Digits(integer = 9, fraction = 3) BigDecimal quantity,
    @NotBlank @Pattern(regexp = "kg|t|L|un") String unit,
    @NotNull @Future LocalDate deadline,
    @NotBlank @Size(max = 160) String companyName,
    @NotBlank @Email @Size(max = 200) String contactEmail,
    UUID supplierId,
    UUID productId
) {}
