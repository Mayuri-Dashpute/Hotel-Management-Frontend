package com.hotel_frontend.controller;

import com.hotel_frontend.service.BackendClient;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
class RecordsProxyController {
    private static final int MAX_BODY = 128 * 1024;
    private final BackendClient backend;

    RecordsProxyController(BackendClient backend) {
        this.backend = backend;
    }

    @RequestMapping(path = {"/records", "/records/**"}, method = {
        RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE
    })
    ResponseEntity<byte[]> forward(HttpServletRequest request) throws IOException {
        String path = request.getRequestURI();
        if (!path.matches("/records(?:/[a-z-]+(?:/(?:[0-9]+|options))?)?")) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        if (!request.getMethod().equals("GET") && !"dashboard".equals(request.getHeader("X-Hotel-Request"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        byte[] body = request.getInputStream().readNBytes(MAX_BODY + 1);
        if (body.length > MAX_BODY) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE);
        }
        var result = backend.exchange(path, request.getQueryString(), request.getMethod(), body);
        return ResponseEntity.status(result.statusCode())
            .header(HttpHeaders.CONTENT_TYPE, result.headers().firstValue("Content-Type").orElse("application/json"))
            .cacheControl(CacheControl.noStore())
            .body(result.body().length == 0 ? null : result.body());
    }
}
