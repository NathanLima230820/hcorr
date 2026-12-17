package com.hcorr.features.clientes.service;

import com.hcorr.common.entity.Cliente;
import com.hcorr.common.entity.TipoDePessoa;
import com.hcorr.common.entity.Vendedor;
import com.hcorr.common.repository.ClienteRepository;
import com.hcorr.common.repository.VendedorRepository;
import com.hcorr.features.clientes.dto.request.ClienteRequest;
import com.hcorr.features.clientes.dto.response.ClienteEditarResponse;
import com.hcorr.features.clientes.dto.response.ClienteListarResponse;
import com.hcorr.features.clientes.dto.response.ClienteResponse;
import com.hcorr.features.clientes.filter.ClienteFilter;
import com.hcorr.shared.dto.PaginaResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.UsuarioAutenticado;
import com.hcorr.shared.util.DocumentoBrasileiro;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Locale;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDeCliente {

    private static final String CELULAR_INVALIDO = "O celular deve ter DDD e número!";
    private static final String CEP_INVALIDO = "O CEP deve ter 8 dígitos!";
    private static final String CNPJ_INVALIDO = "Informe um CNPJ válido!";
    private static final String CPF_INVALIDO = "Informe um CPF válido!";
    private static final String DOCUMENTO_EM_USO = "Já existe cliente com este CPF ou CNPJ!";
    private static final String NAO_ENCONTRADO = "Cliente não encontrado!";
    private static final String NASCIMENTO_FUTURO = "A data de nascimento não pode ser no futuro!";
    private static final String NASCIMENTO_OBRIGATORIO = "Informe a data de nascimento!";
    private static final String SEXO_OBRIGATORIO = "Selecione o sexo!";
    private static final String TELEFONE_INVALIDO = "O telefone deve ter DDD e número!";
    private static final String UF_INVALIDA = "Informe uma UF válida!";
    private static final String VENDEDOR_NAO_ENCONTRADO = "Vendedor não encontrado!";

    private static final Set<String> UFS = Set.of(
            "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS", "MT", "PA",
            "PB", "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO");

    private final ClienteRepository clienteRepository;
    private final Clock relogio;
    private final UsuarioAutenticado usuarioAutenticado;
    private final VendedorRepository vendedorRepository;

    @Transactional(readOnly = true)
    public PaginaResponse<ClienteListarResponse> listar(ClienteFilter filtro, Pageable pagina) {
        return PaginaResponse.de(
                clienteRepository.listar(filtro.apenasAtivos(), termoDe(filtro), pagina),
                ClienteListarResponse::from);
    }

    @Transactional(readOnly = true)
    public ClienteEditarResponse editar(Long id) {
        return ClienteEditarResponse.from(buscar(id));
    }

    @Transactional
    public ClienteResponse criar(ClienteRequest requisicao) {
        Cliente cliente = Cliente.builder().build();
        preencher(cliente, requisicao, null);
        return ClienteResponse.from(clienteRepository.save(cliente));
    }

    @Transactional
    public ClienteResponse atualizar(Long id, ClienteRequest requisicao) {
        Cliente cliente = buscar(id);
        preencher(cliente, requisicao, id);
        return ClienteResponse.from(clienteRepository.save(cliente));
    }

    @Transactional
    public void excluir(Long id) {
        clienteRepository.delete(buscar(id));
    }

    @Transactional(readOnly = true)
    public PaginaResponse<ClienteListarResponse> listarDoVendedor(ClienteFilter filtro, Pageable pagina) {
        return PaginaResponse.de(
                clienteRepository.listarDoVendedor(vendedorDaSessao().getId(), filtro.apenasAtivos(),
                        termoDe(filtro), pagina),
                ClienteListarResponse::from);
    }

    @Transactional(readOnly = true)
    public ClienteEditarResponse editarDoVendedor(Long id) {
        return ClienteEditarResponse.from(buscarDoVendedor(id));
    }

    @Transactional
    public ClienteResponse criarPeloVendedor(ClienteRequest requisicao) {
        Cliente cliente = Cliente.builder().vendedor(vendedorDaSessao()).build();
        preencher(cliente, requisicao, null);
        return ClienteResponse.from(clienteRepository.save(cliente));
    }

    @Transactional
    public ClienteResponse atualizarPeloVendedor(Long id, ClienteRequest requisicao) {
        Cliente cliente = buscarDoVendedor(id);
        preencher(cliente, requisicao, id);
        return ClienteResponse.from(clienteRepository.save(cliente));
    }

    private Vendedor vendedorDaSessao() {
        return usuarioAutenticado.login()
                .flatMap(vendedorRepository::buscarPorLogin)
                .orElseThrow(() -> new RecursoNaoEncontradoException(VENDEDOR_NAO_ENCONTRADO));
    }

    private Cliente buscarDoVendedor(Long id) {
        return clienteRepository.buscarDoVendedor(id, vendedorDaSessao().getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO));
    }

    private void preencher(Cliente cliente, ClienteRequest requisicao, Long id) {
        boolean fisica = requisicao.tipo() == TipoDePessoa.PESSOA_FISICA;
        String documento = DocumentoBrasileiro.somenteDigitos(requisicao.documento());

        if (fisica && !DocumentoBrasileiro.cpfValido(documento)) {
            throw new RegraNegocioException(CPF_INVALIDO);
        }
        if (!fisica && !DocumentoBrasileiro.cnpjValido(documento)) {
            throw new RegraNegocioException(CNPJ_INVALIDO);
        }
        if (clienteRepository.contarPorDocumento(documento, id) > 0) {
            throw new RegraNegocioException(DOCUMENTO_EM_USO);
        }

        if (fisica) {
            validarPessoaFisica(requisicao);
        }

        cliente.setAtivo(requisicao.ativo());
        cliente.setBairro(texto(requisicao.bairro()));
        cliente.setCelular(telefone(requisicao.celular(), CELULAR_INVALIDO));
        cliente.setCep(cep(requisicao.cep()));
        cliente.setCidade(texto(requisicao.cidade()));
        cliente.setComplemento(texto(requisicao.complemento()));
        cliente.setDataNascimento(fisica ? requisicao.dataNascimento() : null);
        cliente.setDocumento(documento);
        cliente.setEmail(texto(requisicao.email()));
        cliente.setLogradouro(texto(requisicao.logradouro()));
        cliente.setNome(requisicao.nome().trim());
        cliente.setNomeContato(fisica ? null : texto(requisicao.nomeContato()));
        cliente.setNomeFantasia(fisica ? null : texto(requisicao.nomeFantasia()));
        cliente.setNumero(texto(requisicao.numero()));
        cliente.setSexo(fisica ? requisicao.sexo() : null);
        cliente.setTelefone(telefone(requisicao.telefone(), TELEFONE_INVALIDO));
        cliente.setTipo(requisicao.tipo());
        cliente.setUf(uf(requisicao.uf()));
    }

    private void validarPessoaFisica(ClienteRequest requisicao) {
        if (requisicao.dataNascimento() == null) {
            throw new RegraNegocioException(NASCIMENTO_OBRIGATORIO);
        }
        if (requisicao.dataNascimento().isAfter(LocalDate.now(relogio))) {
            throw new RegraNegocioException(NASCIMENTO_FUTURO);
        }
        if (requisicao.sexo() == null) {
            throw new RegraNegocioException(SEXO_OBRIGATORIO);
        }
    }

    private Cliente buscar(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO));
    }

    private String texto(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }

    private String telefone(String valor, String mensagem) {
        String digitos = DocumentoBrasileiro.somenteDigitos(valor);
        if (digitos.isEmpty()) {
            return null;
        }
        if (digitos.length() < 10 || digitos.length() > 11) {
            throw new RegraNegocioException(mensagem);
        }
        return digitos;
    }

    private String cep(String valor) {
        String digitos = DocumentoBrasileiro.somenteDigitos(valor);
        if (digitos.isEmpty()) {
            return null;
        }
        if (digitos.length() != 8) {
            throw new RegraNegocioException(CEP_INVALIDO);
        }
        return digitos;
    }

    private String uf(String valor) {
        String uf = texto(valor);
        if (uf == null) {
            return null;
        }
        uf = uf.toUpperCase(Locale.ROOT);
        if (!UFS.contains(uf)) {
            throw new RegraNegocioException(UF_INVALIDA);
        }
        return uf;
    }

    private String termoDe(ClienteFilter filtro) {
        if (filtro.termo() == null || filtro.termo().isBlank()) {
            return null;
        }
        String termo = filtro.termo().trim().toLowerCase(Locale.ROOT);
        String digitos = DocumentoBrasileiro.somenteDigitos(termo);
        return digitos.length() >= 3 && termo.matches("[\\d.\\-/ ]+") ? digitos : termo;
    }
}
