package com.hcorr;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;

@SpringBootApplication
@ConfigurationPropertiesScan
public class HcorrApplication extends SpringBootServletInitializer {

    public static void main(String[] args) {
        SpringApplication.run(HcorrApplication.class, args);
    }
}
