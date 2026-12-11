
package com.haeks.backendapi.client;

import com.haeks.backendapi.config.ServiceUrlProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    @Bean
    public RestClient userRestClient(ServiceUrlProperties properties) {
        return createClient(properties.user().baseUrl());
    }

    @Bean
    public RestClient productRestClient(ServiceUrlProperties properties) {
        return createClient(properties.product().baseUrl());
    }

    @Bean
    public RestClient orderRestClient(ServiceUrlProperties properties) {
        return createClient(properties.order().baseUrl());
    }

    private RestClient createClient(String baseUrl) {
        return RestClient.builder()
                .baseUrl(baseUrl)
                .build();
    }
}
