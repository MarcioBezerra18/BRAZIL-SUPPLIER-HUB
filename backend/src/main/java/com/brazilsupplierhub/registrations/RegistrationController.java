package com.brazilsupplierhub.registrations;

import com.brazilsupplierhub.shared.Receipt;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/registrations")
public class RegistrationController {
    private final RegistrationRepository registrations;
    public RegistrationController(RegistrationRepository registrations) { this.registrations = registrations; }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) @Transactional
    public Receipt register(@Valid @RequestBody RegistrationInput input) {
        Registration registration = registrations.save(new Registration(input));
        return new Receipt(registration.getId(), registration.getStatus());
    }
}
