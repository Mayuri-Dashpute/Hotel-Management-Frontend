package com.hotel_frontend.service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BackendClient {
    private final URI backend;
    private final String token;
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();

    public BackendClient(@Value("${hotel.backend.url}") URI backend, @Value("${hotel.backend.token}") String token) {
        if (!Set.of("http", "https").contains(backend.getScheme()) || backend.getHost() == null
            || backend.getUserInfo() != null || backend.getQuery() != null || backend.getFragment() != null
            || !Set.of("", "/").contains(backend.getPath()) || token.length() < 24) {
            throw new IllegalArgumentException("Configure HOTEL_BACKEND_URL and a HOTEL_API_TOKEN of at least 24 characters.");
        }
        this.backend = backend;
        this.token = token;
    }

    public HttpResponse<byte[]> exchange(String path, String query, String method, byte[] body) {
        String target = path + (query == null ? "" : "?" + query);
        HttpRequest request = HttpRequest.newBuilder(backend.resolve(target))
            .timeout(Duration.ofSeconds(15))
            .header("X-Hotel-Token", token)
            .header("Content-Type", "application/json")
            .method(method, body.length == 0
                ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofByteArray(body))
            .build();
        try {
            return client.send(request, HttpResponse.BodyHandlers.ofByteArray());
        } catch (IOException error) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "The frontend could not reach the backend.", error);
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Request interrupted.", error);
        }
    }
}
