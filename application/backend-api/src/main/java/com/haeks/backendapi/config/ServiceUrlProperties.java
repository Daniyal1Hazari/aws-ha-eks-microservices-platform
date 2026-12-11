
package com.haeks.backendapi.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.services")
public record ServiceUrlProperties(
        Service user,
        Service product,
        Service order
) {
    public record Service(String baseUrl) {
    }
}
