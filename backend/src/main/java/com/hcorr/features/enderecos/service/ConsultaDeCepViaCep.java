package com.hcorr.features.enderecos.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.hcorr.features.enderecos.dto.response.EnderecoResponse;
import com.hcorr.shared.exception.ServicoExternoIndisponivelException;
import com.hcorr.shared.util.DocumentoBrasileiro;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
public class ConsultaDeCepViaCep implements ConsultaDeCep {

    private static final String INDISPONIVEL = "Não foi possível buscar o CEP. Preencha o endereço manualmente!";

    private final RestClient cliente;

    @Autowired
    public ConsultaDeCepViaCep(
            @Value("${hcorr.cep.url:https://viacep.com.br/ws}") String url,
            @Value("${hcorr.cep.tempo-limite-ms:5000}") int tempoLimiteMs) {
        this(clienteCom(url, tempoLimiteMs));
    }

    ConsultaDeCepViaCep(RestClient cliente) {
        this.cliente = cliente;
    }

    @Override
    public Optional<EnderecoResponse> buscar(String cep) {
        try {
            RespostaDoViaCep resposta = cliente.get()
                    .uri("/{cep}/json/", cep)
                    .retrieve()
                    .body(RespostaDoViaCep.class);
            if (resposta == null || Boolean.TRUE.equals(resposta.erro())) {
                return Optional.empty();
            }
            return Optional.of(new EnderecoResponse(
                    vazioComoNulo(resposta.bairro()),
                    DocumentoBrasileiro.somenteDigitos(resposta.cep()),
                    vazioComoNulo(resposta.localidade()),
                    vazioComoNulo(resposta.complemento()),
                    vazioComoNulo(resposta.logradouro()),
                    vazioComoNulo(resposta.uf())));
        } catch (HttpClientErrorException.BadRequest | HttpClientErrorException.NotFound excecao) {
            return Optional.empty();
        } catch (RestClientException excecao) {
            throw new ServicoExternoIndisponivelException(INDISPONIVEL);
        }
    }

    private static RestClient clienteCom(String url, int tempoLimiteMs) {
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(tempoLimiteMs);
        fabrica.setReadTimeout(tempoLimiteMs);
        return RestClient.builder().baseUrl(url).requestFactory(fabrica).build();
    }

    private static String vazioComoNulo(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record RespostaDoViaCep(
            String bairro,
            String cep,
            String complemento,
            Boolean erro,
            String localidade,
            String logradouro,
            String uf) {
    }
}
