package com.hcorr.shared.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@Profile("dev")
public class ConfiguracaoDeSegurancaH2 {

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    public SecurityFilterChain cadeiaDoConsoleH2(HttpSecurity http) throws Exception {
        return http
                .securityMatcher("/h2", "/h2/**")
                .csrf(AbstractHttpConfigurer::disable)
                .headers(cabecalhos -> cabecalhos.frameOptions(frames -> frames.sameOrigin()))
                .authorizeHttpRequests(autorizacao -> autorizacao.anyRequest().permitAll())
                .build();
    }
}
