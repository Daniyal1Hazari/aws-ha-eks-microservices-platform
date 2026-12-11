
package com.haeks.userservice;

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
@RequestMapping("/api/users")
public class UserController {

    private final DynamoDbClient dynamoDbClient;
    private final String tableName = "HAUsers";

    public UserController(DynamoDbClient dynamoDbClient) {
        this.dynamoDbClient = dynamoDbClient;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getUsers() {

        List<Map<String, String>> users = new ArrayList<>();

        dynamoDbClient.scanPaginator(
                ScanRequest.builder()
                        .tableName(tableName)
                        .build()
        ).items().forEach(item -> {
            Map<String, String> user = new HashMap<>();

            item.forEach((key, value) -> {
                if (value.s() != null) {
                    user.put(key, value.s());
                }
            });

            users.add(user);
        });

        return ResponseEntity.ok(Map.of(
                "items", users,
                "serviceVersion", "user-service-v2"
        ));
    }

    @PostMapping
    public ResponseEntity<?> createUser(
            @RequestBody Map<String, String> request) {

        String userId = request.get("userId");
        String name = request.get("name");
        String email = request.get("email");

        if (isBlank(userId) || isBlank(name) || isBlank(email)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "userId, name and email are required"));
        }

        Map<String, AttributeValue> item = new HashMap<>();

        item.put("userId", AttributeValue.builder().s(userId).build());
        item.put("name", AttributeValue.builder().s(name).build());
        item.put("email", AttributeValue.builder().s(email).build());

        dynamoDbClient.putItem(
                PutItemRequest.builder()
                        .tableName(tableName)
                        .item(item)
                        .build()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "message", "User created successfully",
                        "item", Map.of(
                                "userId", userId,
                                "name", name,
                                "email", email
                        )
                ));
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable String userId) {

        if (isBlank(userId)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "userId is required"));
        }

        dynamoDbClient.deleteItem(
                DeleteItemRequest.builder()
                        .tableName(tableName)
                        .key(Map.of(
                                "userId",
                                AttributeValue.builder().s(userId).build()
                        ))
                        .conditionExpression("attribute_exists(userId)")
                        .build()
        );

        return ResponseEntity.ok(Map.of(
                "message", "User deleted successfully",
                "userId", userId
        ));
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
