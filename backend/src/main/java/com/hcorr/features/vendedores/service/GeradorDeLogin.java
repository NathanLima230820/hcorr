package com.hcorr.features.vendedores.service;

import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.shared.exception.RegraNegocioException;
import java.text.Normalizer;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class GeradorDeLogin {

    private static final int TAMANHO_MAXIMO_DA_BASE = 45;
    private static final String NOME_SEM_LETRAS = "Informe um nome com letras para gerar o login!";

    private final UsuarioRepository usuarioRepository;

    public String gerar(String nome) {
        String base = baseDe(nome);
        String candidato = base;
        int numero = 1;
        while (usuarioRepository.contarPorLoginSemCaixa(candidato) > 0) {
            candidato = base + numero;
            numero += 1;
        }
        return candidato;
    }

    static String baseDe(String nome) {
        String semAcento = Normalizer.normalize(nome == null ? "" : nome, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);

        List<String> palavras = Arrays.stream(semAcento.split("[^a-z]+"))
                .filter(palavra -> !palavra.isEmpty())
                .toList();

        if (palavras.isEmpty()) {
            throw new RegraNegocioException(NOME_SEM_LETRAS);
        }

        String base = palavras.size() == 1
                ? palavras.getFirst()
                : palavras.getFirst().charAt(0) + palavras.getLast();

        return base.length() > TAMANHO_MAXIMO_DA_BASE ? base.substring(0, TAMANHO_MAXIMO_DA_BASE) : base;
    }
}
