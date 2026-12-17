package com.hcorr.features.vendedores.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.hcorr.common.entity.Banco;
import com.hcorr.common.entity.Cliente;
import com.hcorr.common.entity.ParametroGeral;
import com.hcorr.common.entity.TipoDePessoa;
import com.hcorr.common.entity.Usuario;
import com.hcorr.common.entity.Vendedor;
import com.hcorr.common.repository.BancoRepository;
import com.hcorr.common.repository.ParametroGeralRepository;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.common.repository.VendedorRepository;
import com.hcorr.features.vendedores.dto.request.VendedorRequest;
import com.hcorr.features.vendedores.dto.response.VendedorEditarResponse;
import com.hcorr.features.vendedores.dto.response.VendedorResponse;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.UsuarioAutenticado;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("test")
@Import({GeradorDeLogin.class, ServicoDeVendedor.class, UsuarioAutenticado.class})
class ServicoDeVendedorBancoTest {

    private static final String CPF_NATHAN = "52998224725";
    private static final String CPF_NATHALIA = "11144477735";

    private Banco banco;

    @Autowired
    private BancoRepository bancoRepository;

    @Autowired
    private EntityManager entityManager;

    @Autowired
    private ParametroGeralRepository parametroGeralRepository;

    @Autowired
    private PerfilAcessoRepository perfilAcessoRepository;

    @Autowired
    private ServicoDeVendedor servico;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private VendedorRepository vendedorRepository;

    @BeforeEach
    void preparar() {
        ParametroGeral parametro = parametroGeralRepository.buscar()
                .orElseGet(() -> ParametroGeral.builder().build());
        parametro.setSenhaPadraoVendedor("$2a$10$hash-da-senha-padrao");
        parametroGeralRepository.save(parametro);

        banco = bancoRepository.save(Banco.builder().ativo(true).codigo("341").nome("Itaú").build());
    }

    @Test
    void criarDeveGerarOUsuarioComLoginSenhaPadraoEPerfilDeVendedor() {
        VendedorResponse resposta = servico.criar(requisicao("Nathan Lima", CPF_NATHAN, banco.getId()));
        limpar();

        Usuario usuario = usuarioRepository.buscarComPermissoes("nlima").orElseThrow();
        assertThat(resposta.login()).isEqualTo("nlima");
        assertThat(usuario.getNome()).isEqualTo("Nathan Lima");
        assertThat(usuario.getSenha()).isEqualTo("$2a$10$hash-da-senha-padrao");
        assertThat(usuario.isTrocarSenha()).isTrue();
        assertThat(usuario.getPerfilAcesso().isVendedor()).isTrue();
        assertThat(usuario.getCpf()).isNull();

        VendedorEditarResponse edicao = servico.editar(resposta.id());
        assertThat(edicao.bancoId()).isEqualTo(banco.getId());
        assertThat(edicao.bancoNome()).isEqualTo("341 - Itaú");
        assertThat(edicao.agencia()).isEqualTo("1234");
        assertThat(edicao.conta()).isEqualTo("56789-0");
        assertThat(edicao.pix()).isEqualTo("nathan@exemplo.com");
        assertThat(edicao.telefone()).isEqualTo("27999998888");
    }

    @Test
    void loginRepetidoDeveGanharNumeroNoFim() {
        servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null));
        VendedorResponse segundo = servico.criar(requisicao("Nathália Lima", CPF_NATHALIA, null));

        assertThat(segundo.login()).isEqualTo("nlima1");
    }

    @Test
    void semSenhaPadraoNaoDeveCriarNemOUsuario() {
        ParametroGeral parametro = parametroGeralRepository.buscar().orElseThrow();
        parametro.setSenhaPadraoVendedor(null);
        parametroGeralRepository.save(parametro);
        long usuariosAntes = usuarioRepository.count();

        assertThatThrownBy(() -> servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Cadastre a senha padrão em Parâmetros gerais!");
        assertThat(usuarioRepository.count()).isEqualTo(usuariosAntes);
    }

    @Test
    void cpfRepetidoOuInvalidoDeveSerCriticado() {
        servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null));

        assertThatThrownBy(() -> servico.criar(requisicao("Outro Nome", CPF_NATHAN, null)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Já existe vendedor com este CPF!");
        assertThatThrownBy(() -> servico.criar(requisicao("Outro Nome", "11111111111", null)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Informe um CPF válido!");
    }

    @Test
    void bancoInativoNaoDeveEntrarEmVendedorNovo() {
        Banco inativo = bancoRepository.save(Banco.builder().ativo(false).codigo("001").nome("BB").build());

        assertThatThrownBy(() -> servico.criar(requisicao("Nathan Lima", CPF_NATHAN, inativo.getId())))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("O banco selecionado está inativo!");
    }

    @Test
    void atualizarDeveLevarNomeEAtivoParaOUsuarioSemTrocarOLogin() {
        VendedorResponse criado = servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null));

        servico.atualizar(criado.id(), new VendedorRequest(null, false, null, null, CPF_NATHAN, null,
                "Nathan Souza Lima", null, null));
        limpar();

        Usuario usuario = usuarioRepository.buscarPorLogin("nlima").orElseThrow();
        assertThat(usuario.getNome()).isEqualTo("Nathan Souza Lima");
        assertThat(usuario.isAtivo()).isFalse();
        assertThat(servico.editar(criado.id()).login()).isEqualTo("nlima");
    }

    @Test
    void vendedorComClientesNaoDeveSerExcluido() {
        VendedorResponse criado = servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null));
        entityManager.persist(Cliente.builder()
                .ativo(true)
                .documento("16899535009")
                .nome("Mariana Souza")
                .tipo(TipoDePessoa.PESSOA_FISICA)
                .vendedor(vendedorRepository.findById(criado.id()).orElseThrow())
                .build());

        assertThatThrownBy(() -> servico.excluir(criado.id()))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Não é possível excluir: o vendedor tem clientes cadastrados. Inative o vendedor!");
    }

    @Test
    void excluirDeveApagarOVendedorEOUsuario() {
        VendedorResponse criado = servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null));

        servico.excluir(criado.id());
        limpar();

        assertThat(vendedorRepository.findById(criado.id())).isEmpty();
        assertThat(usuarioRepository.buscarPorLogin("nlima")).isEmpty();
    }

    @Test
    void perfilDeVendedorNaoDeveAparecerNaSelecaoDePerfis() {
        assertThat(perfilAcessoRepository.buscarVendedor()).isPresent();
        assertThat(perfilAcessoRepository.listarParaSelecao()).noneMatch(perfil -> perfil.isVendedor());
    }

    @Test
    void vendedorNaoDeveContarComoUsuarioAtivoDoSistema() {
        long antes = usuarioRepository.contarAtivos(null);
        servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null));

        assertThat(usuarioRepository.contarAtivos(null)).isEqualTo(antes);
        assertThat(vendedorRepository.findAll()).extracting(Vendedor::getNome).contains("Nathan Lima");
    }

    private VendedorRequest requisicao(String nome, String cpf, Long bancoId) {
        return new VendedorRequest("1234", true, bancoId, "56789-0", cpf, "nathan@exemplo.com", nome,
                "nathan@exemplo.com", "(27) 99999-8888");
    }

    private void limpar() {
        entityManager.flush();
        entityManager.clear();
    }
}
