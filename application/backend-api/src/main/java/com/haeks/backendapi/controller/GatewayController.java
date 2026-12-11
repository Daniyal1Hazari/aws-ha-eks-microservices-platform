
package com.haeks.backendapi.controller;

import com.haeks.backendapi.service.GatewayService;
import tools.jackson.databind.JsonNode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class GatewayController {

    private final GatewayService gatewayService;

    public GatewayController(GatewayService gatewayService) {
        this.gatewayService = gatewayService;
    }

    @GetMapping("/users")
    public ResponseEntity<JsonNode> getUsers() {
        return gatewayService.getUsers();
    }

    @PostMapping("/users")
    public ResponseEntity<JsonNode> createUser(
            @RequestBody JsonNode request) {
        return gatewayService.createUser(request);
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<JsonNode> deleteUser(
            @PathVariable String userId) {
        return gatewayService.deleteUser(userId);
    }

    @GetMapping("/products")
    public ResponseEntity<JsonNode> getProducts() {
        return gatewayService.getProducts();
    }

    @PostMapping("/products")
    public ResponseEntity<JsonNode> createProduct(
            @RequestBody JsonNode request) {
        return gatewayService.createProduct(request);
    }

    @DeleteMapping("/products/{productId}")
    public ResponseEntity<JsonNode> deleteProduct(
            @PathVariable String productId) {
        return gatewayService.deleteProduct(productId);
    }

    @GetMapping("/orders")
    public ResponseEntity<JsonNode> getOrders() {
        return gatewayService.getOrders();
    }

    @PostMapping("/orders")
    public ResponseEntity<JsonNode> createOrder(
            @RequestBody JsonNode request) {
        return gatewayService.createOrder(request);
    }

    @DeleteMapping("/orders/{orderId}")
    public ResponseEntity<JsonNode> deleteOrder(
            @PathVariable String orderId) {
        return gatewayService.deleteOrder(orderId);
    }
}
