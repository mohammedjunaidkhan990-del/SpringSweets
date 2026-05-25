package com.project.gateway.config;

import com.project.gateway.filter.JWTAuthenticationFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableReactiveMethodSecurity;
import org.springframework.security.config.web.server.SecurityWebFiltersOrder;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

@Configuration
@EnableReactiveMethodSecurity
public class SecurityConfig {

    private final JWTAuthenticationFilter jwtAuthenticationFilter;
    private static final String ROLE_ADMIN = "ADMIN";
    private static final String ROLE_USER = "USER";

    public SecurityConfig(JWTAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http) {
        return http
                .csrf(ServerHttpSecurity.CsrfSpec::disable)
                .httpBasic(ServerHttpSecurity.HttpBasicSpec::disable)
                .formLogin(ServerHttpSecurity.FormLoginSpec::disable)
                .cors(cors -> {}) // CORS enabled
                .authorizeExchange(exchanges -> exchanges
                        .pathMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .pathMatchers("/auth/**").permitAll()

                        
                        .pathMatchers("/swagger-ui/**", "/v3/api-docs/**", "/swagger-ui.html").permitAll()

                        .pathMatchers("/product/user/**").hasAuthority(ROLE_USER)
                        .pathMatchers("/product/admin/**").hasAuthority(ROLE_ADMIN)
                        .pathMatchers("/product/**").hasAnyAuthority(ROLE_USER, ROLE_ADMIN)

                        .pathMatchers("/category/user/**").hasAuthority(ROLE_USER)
                        .pathMatchers("/category/admin/**").hasAuthority(ROLE_ADMIN)
                        .pathMatchers("/category/**").hasAnyAuthority(ROLE_USER, ROLE_ADMIN)

                        .pathMatchers("/cart/user/**").hasAuthority(ROLE_USER)
                        .pathMatchers("/cart/admin/**").hasAuthority(ROLE_ADMIN)
                        .pathMatchers("/cart/**").hasAnyAuthority(ROLE_USER, ROLE_ADMIN)

                        .pathMatchers("/orderbill/user/**").hasAuthority(ROLE_USER)
                        .pathMatchers("/orderbill/admin/**").hasAuthority(ROLE_ADMIN)
                        .pathMatchers("/orderbill/**").hasAnyAuthority(ROLE_USER, ROLE_ADMIN)

                        .pathMatchers("/customers/user/**").hasAuthority(ROLE_USER)
                        .pathMatchers("/customers/admin/**").hasAuthority(ROLE_ADMIN)
                        .pathMatchers("/customers/**").hasAnyAuthority(ROLE_USER, ROLE_ADMIN)

                        .pathMatchers("/items/user/**").hasAuthority(ROLE_USER)
                        .pathMatchers("/items/admin/**").hasAuthority(ROLE_ADMIN)
                        .pathMatchers("/items/**").hasAnyAuthority(ROLE_USER, ROLE_ADMIN)

                        .pathMatchers("/orders/user/**").hasAuthority(ROLE_USER)
                        .pathMatchers("/orders/admin/**").hasAuthority(ROLE_ADMIN)
                        .pathMatchers("/orders/**").hasAnyAuthority(ROLE_USER, ROLE_ADMIN)

                        .pathMatchers("/payment/user/**").hasAuthority(ROLE_USER)
                        .pathMatchers("/payment/admin/**").hasAuthority(ROLE_ADMIN)
                        .pathMatchers("/payment/**").hasAnyAuthority(ROLE_USER, ROLE_ADMIN)

                        .anyExchange().authenticated()
                )
                .addFilterAt(jwtAuthenticationFilter, SecurityWebFiltersOrder.AUTHENTICATION)
                .build();
    }
}
