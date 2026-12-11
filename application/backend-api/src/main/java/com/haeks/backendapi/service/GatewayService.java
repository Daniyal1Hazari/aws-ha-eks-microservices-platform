
package com.haeks.backendapi.service;

import tools.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class GatewayService {

    private final RestClient userRestClient;
    private final RestClient productRestClient;
    private final RestClient orderRestClient;

    public GatewayService(
            @Qualifier("userRestClient") RestClient userRestClient,
            @Qualifier("productRestClient") RestClient productRestClient,
            @Qualifier("orderRestClient") RestClient orderRestClient) {

        this.userRestClient = userRestClient;
        this.productRestClient = productRestClient;
        this.orderRestClient = orderRestClient;
    }

    public ResponseEntity<JsonNode> getUsers() {
        return forwardGet(userRestClient, "/api/users");
    }

    public ResponseEntity<JsonNode> createUser(JsonNode request) {
        return forwardPost(userRestClient, "/api/users", request);
    }

    public ResponseEntity<JsonNode> deleteUser(String userId) {
        return forwardDelete(
                userRestClient,
                "/api/users/" + encodePathSegment(userId)
        );
    }

    public ResponseEntity<JsonNode> getProducts() {
        return forwardGet(productRestClient, "/api/products");
    }

    public ResponseEntity<JsonNode> createProduct(JsonNode request) {
        return forwardPost(productRestClient, "/api/products", request);
    }

    public ResponseEntity<JsonNode> deleteProduct(String productId) {
        return forwardDelete(
                productRestClient,
                "/api/products/" + encodePathSegment(productId)
        );
    }

    public ResponseEntity<JsonNode> getOrders() {
        return forwardGet(orderRestClient, "/api/orders");
    }

    public ResponseEntity<JsonNode> createOrder(JsonNode request) {
        return forwardPost(orderRestClient, "/api/orders", request);
    }

    public ResponseEntity<JsonNode> deleteOrder(String orderId) {
        return forwardDelete(
                orderRestClient,
                "/api/orders/" + encodePathSegment(orderId)
        );
    }

    private ResponseEntity<JsonNode> forwardGet(
            RestClient client, String path) {

        JsonNode response = client.get()
                .uri(path)
                .retrieve()
                .body(JsonNode.class);

        return ResponseEntity.ok(response);
    }

    private ResponseEntity<JsonNode> forwardPost(
            RestClient client, String path, JsonNode request) {

        JsonNode response = client.post()
                .uri(path)
                .body(request)
                .retrieve()
                .body(JsonNode.class);

        return ResponseEntity.ok(response);
    }

    private ResponseEntity<JsonNode> forwardDelete(
            RestClient client, String path) {

        JsonNode response = client.delete()
                .uri(path)
                .retrieve()
                .body(JsonNode.class);

        return ResponseEntity.ok(response);
    }

    private String encodePathSegment(String value) {
        return java.net.URLEncoder.encode(
                value,
                java.nio.charset.StandardCharsets.UTF_8
        ).replace("+", "%20");
    }
}
