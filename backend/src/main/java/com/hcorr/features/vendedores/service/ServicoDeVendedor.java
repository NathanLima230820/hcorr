package com.hcorr.features.vendedores.service;

import com.hcorr.common.entity.Banco;
import com.hcorr.common.entity.ParametroGeral;
import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.Plano;
import com.hcorr.common.entity.TabelaComissao;
import com.hcorr.common.entity.Usuario;
import com.hcorr.common.entity.Vendedor;
import com.hcorr.common.entity.VendedorComissao;
import com.hcorr.common.repository.BancoRepository;
import com.hcorr.common.repository.ClienteRepository;
import com.hcorr.common.repository.ParametroGeralRepository;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.PlanoRepository;
import com.hcorr.common.repository.TabelaComissaoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.common.repository.VendedorComissaoRepository;
import com.hcorr.common.repository.VendedorRepository;
import com.hcorr.features.vendedores.dto.request.ComissaoRequest;
import com.hcorr.features.vendedores.dto.request.MeusDadosRequest;
import com.hcorr.features.vendedores.dto.request.VendedorRequest;
import com.hcorr.features.vendedores.dto.response.ComissaoDoVendedorResponse;
import com.hcorr.features.vendedores.dto.response.MeusDadosResponse;
import com.hcorr.features.vendedores.dto.response.VendedorEditarResponse;
import com.hcorr.features.vendedores.dto.response.VendedorListarResponse;
import com.hcorr.features.vendedores.dto.response.VendedorResponse;
import com.hcorr.features.vendedores.filter.VendedorFilter;
import com.hcorr.shared.dto.PaginaResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.UsuarioAutenticado;
import com.hcorr.shared.util.DocumentoBrasileiro;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDeVendedor {

    private static final String BANCO_INATIVO = "O banco selecionado está inativo!";
    private static final String BANCO_INVALIDO = "Selecione um banco válido!";
    private static final String COM_CLIENTES =
            "Não é possível excluir: o vendedor tem clientes cadastrados. Inative o vendedor!";
    private static final String CPF_EM_USO = "Já existe vendedor com este CPF!";
    private static final String CPF_INVALIDO = "Informe um CPF válido!";
    private static final String NAO_ENCONTRADO = "Vendedor não encontrado!";
    private static final String OPERADORA_INATIVA = "A operadora do plano %s está inativa!";
    private static final String PERFIL_AUSENTE = "Perfil de vendedor ausente: confira a migration V14";
    private static final String PLANO_INATIVO = "O plano %s está inativo!";
    private static final String PLANO_INVALIDO = "Selecione um plano válido!";
    private static final String PLANO_REPETIDO = "Cada plano pode ter uma tabela de comissão só para o vendedor!";
    private static final String SEM_SENHA_PADRAO = "Cadastre a senha padrão em Parâmetros gerais!";
    private static final String TABELA_INATIVA = "A tabela de comissão %s está inativa!";
    private static final String TABELA_INVALIDA = "Selecione uma tabela de comissão válida!";
    private static final String TELEFONE_INVALIDO = "O telefone deve ter DDD e número!";

    private final BancoRepository bancoRepository;
    private final ClienteRepository clienteRepository;
    private final GeradorDeLogin geradorDeLogin;
    private final ParametroGeralRepository parametroGeralRepository;
    private final PerfilAcessoRepository perfilAcessoRepository;
    private final PlanoRepository planoRepository;
    private final TabelaComissaoRepository tabelaComissaoRepository;
    private final UsuarioAutenticado usuarioAutenticado;
    private final UsuarioRepository usuarioRepository;
    private final VendedorComissaoRepository vendedorComissaoRepository;
    private final VendedorRepository vendedorRepository;

    @Transactional(readOnly = true)
    public PaginaResponse<VendedorListarResponse> listar(VendedorFilter filtro, Pageable pagina) {
        return PaginaResponse.de(
                vendedorRepository.listar(filtro.apenasAtivos(), termoDe(filtro), pagina),
                VendedorListarResponse::from);
    }

    @Transactional(readOnly = true)
    public VendedorEditarResponse editar(Long id) {
        Vendedor vendedor = buscar(id);
        return VendedorEditarResponse.from(vendedor, vendedorComissaoRepository.listarDoVendedor(id).stream()
                .map(ComissaoDoVendedorResponse::from)
                .toList());
    }

    @Transactional
    public VendedorResponse criar(VendedorRequest requisicao) {
        String cpf = cpfDe(requisicao);
        validarCpf(cpf, null);
        Banco banco = bancoDe(requisicao.bancoId(), null);
        String senhaPadrao = senhaPadrao();
        PerfilAcesso perfilVendedor = perfilAcessoRepository.buscarVendedor()
                .orElseThrow(() -> new IllegalStateException(PERFIL_AUSENTE));

        String nome = requisicao.nome().trim();
        Usuario usuario = usuarioRepository.save(Usuario.builder()
                .ativo(requisicao.ativo())
                .login(geradorDeLogin.gerar(nome))
                .nome(nome)
                .perfilAcesso(perfilVendedor)
                .senha(senhaPadrao)
                .trocarSenha(true)
                .build());

        Vendedor vendedor = Vendedor.builder()
                .agencia(texto(requisicao.agencia()))
                .ativo(requisicao.ativo())
                .banco(banco)
                .conta(texto(requisicao.conta()))
                .cpf(cpf)
                .email(texto(requisicao.email()))
                .nome(nome)
                .pix(texto(requisicao.pix()))
                .telefone(telefone(requisicao.telefone()))
                .usuario(usuario)
                .build();
        sincronizarComissoes(vendedor, requisicao.comissoes());

        return VendedorResponse.from(vendedorRepository.save(vendedor));
    }

    @Transactional
    public VendedorResponse atualizar(Long id, VendedorRequest requisicao) {
        Vendedor vendedor = buscar(id);
        String cpf = cpfDe(requisicao);
        validarCpf(cpf, id);
        Long bancoAtual = vendedor.getBanco() == null ? null : vendedor.getBanco().getId();

        String nome = requisicao.nome().trim();
        vendedor.setAgencia(texto(requisicao.agencia()));
        vendedor.setAtivo(requisicao.ativo());
        vendedor.setBanco(bancoDe(requisicao.bancoId(), bancoAtual));
        vendedor.setConta(texto(requisicao.conta()));
        vendedor.setCpf(cpf);
        vendedor.setEmail(texto(requisicao.email()));
        vendedor.setNome(nome);
        vendedor.setPix(texto(requisicao.pix()));
        vendedor.setTelefone(telefone(requisicao.telefone()));
        sincronizarComissoes(vendedor, requisicao.comissoes());

        Usuario usuario = vendedor.getUsuario();
        usuario.setAtivo(requisicao.ativo());
        usuario.setNome(nome);
        usuarioRepository.save(usuario);

        return VendedorResponse.from(vendedorRepository.save(vendedor));
    }

    @Transactional(readOnly = true)
    public MeusDadosResponse meusDados() {
        return MeusDadosResponse.from(vendedorDaSessao());
    }

    @Transactional
    public MeusDadosResponse atualizarMeusDados(MeusDadosRequest requisicao) {
        Vendedor vendedor = vendedorDaSessao();
        Long bancoAtual = vendedor.getBanco() == null ? null : vendedor.getBanco().getId();

        vendedor.setAgencia(texto(requisicao.agencia()));
        vendedor.setBanco(bancoDe(requisicao.bancoId(), bancoAtual));
        vendedor.setConta(texto(requisicao.conta()));
        vendedor.setEmail(texto(requisicao.email()));
        vendedor.setPix(texto(requisicao.pix()));
        vendedor.setTelefone(telefone(requisicao.telefone()));

        return MeusDadosResponse.from(vendedorRepository.save(vendedor));
    }

    @Transactional
    public void excluir(Long id) {
        Vendedor vendedor = buscar(id);
        if (clienteRepository.contarPorVendedor(id) > 0) {
            throw new RegraNegocioException(COM_CLIENTES);
        }
        Usuario usuario = vendedor.getUsuario();
        vendedorRepository.delete(vendedor);
        vendedorRepository.flush();
        usuarioRepository.delete(usuario);
    }

    private Vendedor buscar(Long id) {
        return vendedorRepository.buscarParaEdicao(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO));
    }

    private void sincronizarComissoes(Vendedor vendedor, List<ComissaoRequest> comissoes) {
        List<ComissaoRequest> pedidas = comissoes == null ? List.of() : comissoes;
        Set<Long> planoIds = new HashSet<>();
        for (ComissaoRequest pedida : pedidas) {
            if (!planoIds.add(pedida.planoId())) {
                throw new RegraNegocioException(PLANO_REPETIDO);
            }
        }

        Map<Long, VendedorComissao> atuais = new HashMap<>();
        vendedor.getComissoes().forEach(comissao -> atuais.put(comissao.getPlano().getId(), comissao));

        for (ComissaoRequest pedida : pedidas) {
            VendedorComissao atual = atuais.get(pedida.planoId());
            Plano plano = planoRepository.findById(pedida.planoId())
                    .orElseThrow(() -> new RegraNegocioException(PLANO_INVALIDO));
            TabelaComissao tabela = tabelaComissaoRepository.findById(pedida.tabelaComissaoId())
                    .orElseThrow(() -> new RegraNegocioException(TABELA_INVALIDA));

            if (atual == null && !plano.isAtivo()) {
                throw new RegraNegocioException(PLANO_INATIVO.formatted(plano.getNome()));
            }
            if (atual == null && !plano.getOperadora().isAtivo()) {
                throw new RegraNegocioException(OPERADORA_INATIVA.formatted(plano.getNome()));
            }
            boolean tabelaNova = atual == null || !atual.getTabelaComissao().getId().equals(tabela.getId());
            if (tabelaNova && !tabela.isAtivo()) {
                throw new RegraNegocioException(TABELA_INATIVA.formatted(tabela.getNome()));
            }

            if (atual == null) {
                vendedor.getComissoes().add(VendedorComissao.builder()
                        .plano(plano)
                        .tabelaComissao(tabela)
                        .vendedor(vendedor)
                        .build());
            } else {
                atual.setTabelaComissao(tabela);
            }
        }

        vendedor.getComissoes().removeIf(comissao -> !planoIds.contains(comissao.getPlano().getId()));
    }

    private Vendedor vendedorDaSessao() {
        return usuarioAutenticado.login()
                .flatMap(vendedorRepository::buscarPorLogin)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO));
    }

    private Banco bancoDe(Long bancoId, Long bancoAtual) {
        if (bancoId == null) {
            return null;
        }

        Banco banco = bancoRepository.findById(bancoId)
                .orElseThrow(() -> new RegraNegocioException(BANCO_INVALIDO));

        if (!banco.isAtivo() && !bancoId.equals(bancoAtual)) {
            throw new RegraNegocioException(BANCO_INATIVO);
        }
        return banco;
    }

    private String senhaPadrao() {
        return parametroGeralRepository.buscar()
                .map(ParametroGeral::getSenhaPadraoVendedor)
                .orElseThrow(() -> new RegraNegocioException(SEM_SENHA_PADRAO));
    }

    private void validarCpf(String cpf, Long id) {
        if (vendedorRepository.contarPorCpf(cpf, id) > 0) {
            throw new RegraNegocioException(CPF_EM_USO);
        }
    }

    private String cpfDe(VendedorRequest requisicao) {
        String cpf = DocumentoBrasileiro.somenteDigitos(requisicao.cpf());
        if (!DocumentoBrasileiro.cpfValido(cpf)) {
            throw new RegraNegocioException(CPF_INVALIDO);
        }
        return cpf;
    }

    private String telefone(String valor) {
        String digitos = DocumentoBrasileiro.somenteDigitos(valor);
        if (digitos.isEmpty()) {
            return null;
        }
        if (digitos.length() < 10 || digitos.length() > 11) {
            throw new RegraNegocioException(TELEFONE_INVALIDO);
        }
        return digitos;
    }

    private String texto(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }

    private String termoDe(VendedorFilter filtro) {
        if (filtro.termo() == null || filtro.termo().isBlank()) {
            return null;
        }
        return filtro.termo().trim().toLowerCase();
    }
}
