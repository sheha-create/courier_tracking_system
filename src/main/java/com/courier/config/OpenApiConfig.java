package com.courier.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI courierTrackingOpenAPI() {
        final String securitySchemeName = "bearerAuth";
        return new OpenAPI()
                .info(new Info()
                        .title("AI-Enabled Courier Tracking System API")
                        .description("REST API for the AI-Enabled Courier Tracking System.\n\n" +
                                "Features:\n" +
                                "- JWT Authentication & Role-Based Authorization\n" +
                                "- Courier Shipment Lifecycle Management\n" +
                                "- Real-Time Tracking with History Timeline\n" +
                                "- OTP-Based Delivery Verification\n" +
                                "- AI-Powered ETA Prediction & Chat Support\n" +
                                "- Analytics Dashboard")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Courier Tracking System")
                                .email("support@couriertrack.com"))
                        .license(new License()
                                .name("MIT License")))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName, new SecurityScheme()
                                .name(securitySchemeName)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Enter your JWT Bearer token")));
    }
}
