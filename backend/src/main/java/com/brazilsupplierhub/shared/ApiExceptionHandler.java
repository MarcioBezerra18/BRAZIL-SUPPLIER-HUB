package com.brazilsupplierhub.shared;

import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse validation(MethodArgumentNotValidException exception) {
        return new ErrorResponse("Revise os campos informados. Verifique tamanhos, e-mail, quantidade e data futura.", exception.getBindingResult().getFieldErrors().stream().map(e -> e.getField()).distinct().toList());
    }
    @ExceptionHandler(HttpMessageNotReadableException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse malformed() { return new ErrorResponse("Solicitação inválida. Confira os campos e formatos enviados.", List.of()); }
    @ExceptionHandler(IllegalArgumentException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse invalid(IllegalArgumentException exception) { return new ErrorResponse(exception.getMessage(), List.of()); }
    public record ErrorResponse(String message, List<String> fields) {}
}
