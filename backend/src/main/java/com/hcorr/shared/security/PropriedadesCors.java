package com.hcorr.shared.security;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "hcorr.cors")
public record PropriedadesCors(

        @NotEmpty
        List<String> origens) {
}
