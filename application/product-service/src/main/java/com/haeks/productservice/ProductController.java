
package com.haeks.productservice;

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
@RequestMapping("/api/products")
public class ProductController {

    private final DynamoDbClient dynamoDbClient;
    private final String tableName;

    public ProductController(
            DynamoDbClient dynamoDbClient,
            @Value("${aws.dynamodb.table-name}") String tableName) {
        this.dynamoDbClient = dynamoDbClient;
        this.tableName = tableName;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getProducts() {

        List<Map<String, Object>> products = new ArrayList<>();

        dynamoDbClient.scanPaginator(
                ScanRequest.builder()
                        .tableName(tableName)
                        .build()
        ).items().forEach(item -> {
            Map<String, Object> product = new HashMap<>();

            item.forEach((key, value) -> {
                if (value.s() != null) {
                    product.put(key, value.s());
                } else if (value.n() != null) {
                    product.put(key, Double.parseDouble(value.n()));
                }
            });

            products.add(product);
        });

        return ResponseEntity.ok(Map.of("items", products));
    }

    @PostMapping
    public ResponseEntity<?> createProduct(
            @RequestBody Map<String, Object> request) {

        String productId = stringValue(request.get("productId"));
        String name = stringValue(request.get("name"));
        String category = stringValue(request.get("category"));
        String price = stringValue(request.get("price"));

        if (isBlank(productId) || isBlank(name)
                || isBlank(category) || isBlank(price)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "productId, name, category and price are required"));
        }

        double numericPrice;

        try {
            numericPrice = Double.parseDouble(price);
            if (!Double.isFinite(numericPrice) || numericPrice < 0) {
                throw new NumberFormatException();
            }
        } catch (NumberFormatException exception) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "price must be a valid non-negative number"));
        }

        Map<String, AttributeValue> item = new HashMap<>();

        item.put("productId", AttributeValue.builder().s(productId).build());
        item.put("name", AttributeValue.builder().s(name).build());
        item.put("category", AttributeValue.builder().s(category).build());
        item.put("price", AttributeValue.builder().n(Double.toString(numericPrice)).build());

        dynamoDbClient.putItem(
                PutItemRequest.builder()
                        .tableName(tableName)
                        .item(item)
                        .build()
        );

        Map<String, Object> savedProduct = Map.of(
                "productId", productId,
                "name", name,
                "category", category,
                "price", numericPrice
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "message", "Product created successfully",
                        "item", savedProduct
                ));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<?> deleteProduct(@PathVariable String productId) {

        if (isBlank(productId)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "productId is required"));
        }

        dynamoDbClient.deleteItem(
                DeleteItemRequest.builder()
                        .tableName(tableName)
                        .key(Map.of(
                                "productId",
                                AttributeValue.builder().s(productId).build()
                        ))
                        .conditionExpression("attribute_exists(productId)")
                        .build()
        );

        return ResponseEntity.ok(Map.of(
                "message", "Product deleted successfully",
                "productId", productId
        ));
    }

    private String stringValue(Object value) {
        return value == null ? null : value.toString().trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
