package com.hcorr.shared.exception.handler;

import com.hcorr.shared.exception.CredencialInvalidaException;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.exception.ServicoExternoIndisponivelException;
import com.hcorr.shared.security.TrocaDeSenhaPendente;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Comparator;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
public class ManipuladorGlobalDeExcecoes {

    private static final Logger log = LoggerFactory.getLogger(ManipuladorGlobalDeExcecoes.class);

    @ExceptionHandler(RegraNegocioException.class)
    public ResponseEntity<ApiError> regraDeNegocio(RegraNegocioException excecao, HttpServletRequest requisicao) {
        return resposta(HttpStatus.BAD_REQUEST, "Regra de negócio", excecao.getMessage(), requisicao);
    }

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<ApiError> naoEncontrado(RecursoNaoEncontradoException excecao,
            HttpServletRequest requisicao) {
        return resposta(HttpStatus.NOT_FOUND, "Não encontrado", excecao.getMessage(), requisicao);
    }

    @ExceptionHandler(ServicoExternoIndisponivelException.class)
    public ResponseEntity<ApiError> servicoExternoIndisponivel(ServicoExternoIndisponivelException excecao,
            HttpServletRequest requisicao) {
        return resposta(HttpStatus.SERVICE_UNAVAILABLE, "Serviço externo indisponível", excecao.getMessage(),
                requisicao);
    }

    @ExceptionHandler(CredencialInvalidaException.class)
    public ResponseEntity<ApiError> credencialInvalida(CredencialInvalidaException excecao,
            HttpServletRequest requisicao) {
        return resposta(HttpStatus.UNAUTHORIZED, "Não autenticado", excecao.getMessage(), requisicao);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> validacao(MethodArgumentNotValidException excecao, HttpServletRequest requisicao) {
        List<ApiError.CampoComErro> campos = excecao.getBindingResult().getFieldErrors().stream()
                .map(erro -> new ApiError.CampoComErro(erro.getField(), erro.getDefaultMessage()))
                .sorted(Comparator.comparing(ApiError.CampoComErro::campo))
                .toList();
        ApiError corpo = ApiError.de(HttpStatus.BAD_REQUEST.value(), "Dados inválidos",
                "Verifique os campos informados!", requisicao.getRequestURI(), campos);
        return ResponseEntity.badRequest().body(corpo);
    }

    @ExceptionHandler(HandlerMethodValidationException.class)
    public ResponseEntity<ApiError> validacaoDeParametro(HandlerMethodValidationException excecao,
            HttpServletRequest requisicao) {
        return resposta(HttpStatus.BAD_REQUEST, "Dados inválidos", "Verifique os parâmetros informados!", requisicao);
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ApiError> parametroAusente(MissingServletRequestParameterException excecao,
            HttpServletRequest requisicao) {
        String mensagem = "Informe o parâmetro '%s'!".formatted(excecao.getParameterName());
        return resposta(HttpStatus.BAD_REQUEST, "Dados inválidos", mensagem, requisicao);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiError> tipoInvalido(MethodArgumentTypeMismatchException excecao,
            HttpServletRequest requisicao) {
        String mensagem = "O valor informado para '%s' não é válido!".formatted(excecao.getName());
        return resposta(HttpStatus.BAD_REQUEST, "Dados inválidos", mensagem, requisicao);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiError> corpoIlegivel(HttpMessageNotReadableException excecao,
            HttpServletRequest requisicao) {
        return resposta(HttpStatus.BAD_REQUEST, "Dados inválidos", "Não foi possível ler os dados enviados!",
                requisicao);
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiError> recursoInexistente(NoResourceFoundException excecao,
            HttpServletRequest requisicao) {
        return resposta(HttpStatus.NOT_FOUND, "Não encontrado", "Recurso não encontrado!", requisicao);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiError> acessoNegado(AccessDeniedException excecao, HttpServletRequest requisicao) {
        return resposta(HttpStatus.FORBIDDEN, "Acesso negado", TrocaDeSenhaPendente.mensagemDeAcessoNegado(),
                requisicao);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> inesperada(Exception excecao, HttpServletRequest requisicao) {
        log.error("Erro inesperado em {} {}", requisicao.getMethod(), requisicao.getRequestURI(), excecao);
        return resposta(HttpStatus.INTERNAL_SERVER_ERROR, "Erro interno",
                "Ocorreu um erro inesperado. Tente novamente!", requisicao);
    }

    private ResponseEntity<ApiError> resposta(HttpStatus status, String erro, String mensagem,
            HttpServletRequest requisicao) {
        return ResponseEntity.status(status)
                .body(ApiError.de(status.value(), erro, mensagem, requisicao.getRequestURI()));
    }
}
