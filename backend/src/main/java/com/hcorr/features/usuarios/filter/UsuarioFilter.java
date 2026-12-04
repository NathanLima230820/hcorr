package com.hcorr.features.usuarios.filter;

public record UsuarioFilter(
        boolean apenasAtivos,
        String termo) {
}
