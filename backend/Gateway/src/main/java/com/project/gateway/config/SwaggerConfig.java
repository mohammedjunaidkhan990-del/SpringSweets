package com.project.gateway.config;
import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {
	@Bean
	public OpenAPI customOpenAPI() {
	    return new OpenAPI()
	        .info(new Info()
	            .title("Spring Sweets Tracker API")
	            .version("1.0")
	            .description("API documentation for Spring Sweets Tracker"))
	        .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
	        .components(new Components()
	            .addSecuritySchemes("bearerAuth",
	                new SecurityScheme()
	                    .name("bearerAuth")
	                    .type(SecurityScheme.Type.HTTP)
	                    .scheme("bearer")
	                    .bearerFormat("JWT")));
	}
}
