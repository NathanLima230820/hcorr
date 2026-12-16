package com.hcorr.shared.util;

public final class DocumentoBrasileiro {

    private static final int[] PESOS_DO_CNPJ = {6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};

    private DocumentoBrasileiro() {
    }

    public static String somenteDigitos(String valor) {
        return valor == null ? "" : valor.replaceAll("\\D", "");
    }

    public static boolean cpfValido(String cpf) {
        if (cpf == null || !cpf.matches("\\d{11}") || cpf.chars().distinct().count() == 1) {
            return false;
        }
        return digitoDoCpf(cpf, 9) == cpf.charAt(9) - '0' && digitoDoCpf(cpf, 10) == cpf.charAt(10) - '0';
    }

    public static boolean cnpjValido(String cnpj) {
        if (cnpj == null || !cnpj.matches("\\d{14}") || cnpj.chars().distinct().count() == 1) {
            return false;
        }
        return digitoDoCnpj(cnpj, 12) == cnpj.charAt(12) - '0' && digitoDoCnpj(cnpj, 13) == cnpj.charAt(13) - '0';
    }

    private static int digitoDoCpf(String cpf, int tamanho) {
        int soma = 0;
        for (int indice = 0; indice < tamanho; indice++) {
            soma += (cpf.charAt(indice) - '0') * (tamanho + 1 - indice);
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }

    private static int digitoDoCnpj(String cnpj, int tamanho) {
        int soma = 0;
        int deslocamento = PESOS_DO_CNPJ.length - tamanho;
        for (int indice = 0; indice < tamanho; indice++) {
            soma += (cnpj.charAt(indice) - '0') * PESOS_DO_CNPJ[indice + deslocamento];
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}
