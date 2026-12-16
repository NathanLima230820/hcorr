package com.hcorr.features.clientes.filter;

public record ClienteFilter(
        boolean apenasAtivos,
        String termo) {
}
