
package com.haeks.orderservice;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import software.amazon.awssdk.services.dynamodb.DynamoDbClient;
import software.amazon.awssdk.services.dynamodb.model.AttributeValue;
import software.amazon.awssdk.services.dynamodb.model.DeleteItemRequest;
import software.amazon.awssdk.services.dynamodb.model.PutItemRequest;
import software.amazon.awssdk.services.dynamodb.model.ScanRequest;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final DynamoDbClient dynamoDbClient;
    private final String tableName;

    public OrderController(
            DynamoDbClient dynamoDbClient,
            @Value("${aws.dynamodb.table-name}") String tableName) {
        this.dynamoDbClient = dynamoDbClient;
        this.tableName = tableName;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getOrders() {

        List<Map<String, Object>> orders = new ArrayList<>();

        dynamoDbClient.scanPaginator(
                ScanRequest.builder()
                        .tableName(tableName)
                        .build()
        ).items().forEach(item -> {
            Map<String, Object> order = new HashMap<>();

            item.forEach((key, value) -> {
                if (value.s() != null) {
                    order.put(key, value.s());
                } else if (value.n() != null) {
                    order.put(key, Double.parseDouble(value.n()));
                }
            });

            orders.add(order);
        });

        return ResponseEntity.ok(Map.of("items", orders));
    }

    @PostMapping
    public ResponseEntity<?> createOrder(
            @RequestBody Map<String, Object> request) {

        String orderId = stringValue(request.get("orderId"));
        String userId = stringValue(request.get("userId"));
        String productId = stringValue(request.get("productId"));
        String status = stringValue(request.get("status"));
        String totalAmount = stringValue(request.get("totalAmount"));

        if (isBlank(orderId) || isBlank(userId)
                || isBlank(productId) || isBlank(status)
                || isBlank(totalAmount)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "orderId, userId, productId, status and totalAmount are required"));
        }

        double numericAmount;

        try {
            numericAmount = Double.parseDouble(totalAmount);
            if (!Double.isFinite(numericAmount) || numericAmount < 0) {
                throw new NumberFormatException();
            }
        } catch (NumberFormatException exception) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "totalAmount must be a valid non-negative number"));
        }

        Map<String, AttributeValue> item = new HashMap<>();

        item.put("orderId", AttributeValue.builder().s(orderId).build());
        item.put("userId", AttributeValue.builder().s(userId).build());
        item.put("productId", AttributeValue.builder().s(productId).build());
        item.put("status", AttributeValue.builder().s(status).build());
        item.put("totalAmount", AttributeValue.builder()
                .n(Double.toString(numericAmount)).build());

        dynamoDbClient.putItem(
                PutItemRequest.builder()
                        .tableName(tableName)
                        .item(item)
                        .build()
        );

        Map<String, Object> savedOrder = Map.of(
                "orderId", orderId,
                "userId", userId,
                "productId", productId,
                "status", status,
                "totalAmount", numericAmount
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "message", "Order created successfully",
                        "item", savedOrder
                ));
    }

    @DeleteMapping("/{orderId}")
    public ResponseEntity<?> deleteOrder(@PathVariable String orderId) {

        if (isBlank(orderId)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "orderId is required"));
        }

        dynamoDbClient.deleteItem(
                DeleteItemRequest.builder()
                        .tableName(tableName)
                        .key(Map.of(
                                "orderId",
                                AttributeValue.builder().s(orderId).build()
                        ))
                        .conditionExpression("attribute_exists(orderId)")
                        .build()
        );

        return ResponseEntity.ok(Map.of(
                "message", "Order deleted successfully",
                "orderId", orderId
        ));
    }

    private String stringValue(Object value) {
        return value == null ? null : value.toString().trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
