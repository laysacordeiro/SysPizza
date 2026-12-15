package br.com.syspizza.common.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<?> handleNotFound(
        ResourceNotFoundException exception
    ) {

        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(
                Map.of(
                    "erro",
                    exception.getMessage()
                )
            );
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<?> handleBusiness(
        BusinessException exception
    ) {

        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(
                Map.of(
                    "erro",
                    exception.getMessage()
                )
            );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidation(
        MethodArgumentNotValidException exception
    ) {

        Map<String, String> erros =
            new HashMap<>();

        exception.getBindingResult()
            .getFieldErrors()
            .forEach(error ->
                erros.put(
                    error.getField(),
                    error.getDefaultMessage()
                )
            );

        return ResponseEntity
            .badRequest()
            .body(erros);
    }
}