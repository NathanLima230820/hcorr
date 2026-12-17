package com.hcorr.features.bancos.filter;

public record BancoFilter(
        boolean apenasAtivos,
        String termo) {
}
