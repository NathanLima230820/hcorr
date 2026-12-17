package com.hcorr.shared.security;

import java.util.List;

public final class PortalDoVendedor {

    public static final String AUTORIDADE = "PORTAL:VENDEDOR";

    private PortalDoVendedor() {
    }

    public static List<String> autoridades() {
        return List.of(AUTORIDADE);
    }
}
