package com.hcorr.shared.config;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ConfiguracaoDeRelogio {

    @Bean
    public Clock relogio() {
        return Clock.systemDefaultZone();
    }
}
