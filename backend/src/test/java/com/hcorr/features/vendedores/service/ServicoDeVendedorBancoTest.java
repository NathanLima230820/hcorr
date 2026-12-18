package com.hcorr.features.vendedores.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.hcorr.common.entity.Banco;
import com.hcorr.common.entity.Acomodacao;
import com.hcorr.common.entity.Cliente;
import com.hcorr.common.entity.Operadora;
import com.hcorr.common.entity.ParametroGeral;
import com.hcorr.common.entity.Plano;
import com.hcorr.common.entity.TabelaComissao;
import com.hcorr.common.entity.TipoDePessoa;
import com.hcorr.common.entity.Usuario;
import com.hcorr.common.entity.Vendedor;
import com.hcorr.common.repository.BancoRepository;
import com.hcorr.common.repository.OperadoraRepository;
import com.hcorr.common.repository.ParametroGeralRepository;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.PlanoRepository;
import com.hcorr.common.repository.TabelaComissaoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.common.repository.VendedorRepository;
import com.hcorr.features.vendedores.dto.request.ComissaoRequest;
import com.hcorr.features.vendedores.dto.request.VendedorRequest;
import com.hcorr.features.vendedores.dto.response.VendedorEditarResponse;
import com.hcorr.features.vendedores.dto.response.VendedorResponse;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.UsuarioAutenticado;
import jakarta.persistence.EntityManager;
import java.time.LocalDate;
import java.util.List;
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
    private OperadoraRepository operadoraRepository;

    @Autowired
    private ParametroGeralRepository parametroGeralRepository;

    @Autowired
    private PerfilAcessoRepository perfilAcessoRepository;

    @Autowired
    private PlanoRepository planoRepository;

    @Autowired
    private ServicoDeVendedor servico;

    @Autowired
    private TabelaComissaoRepository tabelaComissaoRepository;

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

        servico.atualizar(criado.id(), new VendedorRequest(null, false, null, null, null, CPF_NATHAN, null,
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

    @Test
    void comissoesDevemSerSalvasEDevolvidasComOperadoraPlanoETabela() {
        Plano plano = plano("Regional Enf", true);
        TabelaComissao tabela = tabelaComissao("Padrão Unimed", true);

        VendedorResponse criado = servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null,
                List.of(new ComissaoRequest(plano.getId(), tabela.getId()))));
        limpar();

        VendedorEditarResponse edicao = servico.editar(criado.id());
        assertThat(edicao.comissoes()).singleElement().satisfies(comissao -> {
            assertThat(comissao.operadoraNome()).isEqualTo("Unimed Vitória");
            assertThat(comissao.planoNome()).isEqualTo("Regional Enf");
            assertThat(comissao.tabelaComissaoNome()).isEqualTo("Padrão Unimed");
        });
    }

    @Test
    void mesmoPlanoDuasVezesDeveSerCriticado() {
        Plano plano = plano("Regional Enf", true);
        TabelaComissao tabela = tabelaComissao("Padrão Unimed", true);

        assertThatThrownBy(() -> servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null, List.of(
                new ComissaoRequest(plano.getId(), tabela.getId()),
                new ComissaoRequest(plano.getId(), tabela.getId())))))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Cada plano pode ter uma tabela de comissão só para o vendedor!");
    }

    @Test
    void planoOuTabelaInativosNaoDevemEntrarEmVinculoNovo() {
        Plano inativo = plano("Antigo", false);
        Plano ativo = plano("Regional Enf", true);
        TabelaComissao tabela = tabelaComissao("Padrão Unimed", true);
        TabelaComissao tabelaInativa = tabelaComissao("Antiga", false);

        assertThatThrownBy(() -> servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null,
                List.of(new ComissaoRequest(inativo.getId(), tabela.getId())))))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("O plano Antigo está inativo!");
        assertThatThrownBy(() -> servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null,
                List.of(new ComissaoRequest(ativo.getId(), tabelaInativa.getId())))))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("A tabela de comissão Antiga está inativa!");
    }

    @Test
    void atualizarDeveTrocarATabelaETirarOVinculoQueNaoVeio() {
        Plano enfermaria = plano("Regional Enf", true);
        Plano apartamento = plano("Regional Apto", true);
        TabelaComissao padrao = tabelaComissao("Padrão Unimed", true);
        TabelaComissao especial = tabelaComissao("Especial", true);
        VendedorResponse criado = servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null, List.of(
                new ComissaoRequest(enfermaria.getId(), padrao.getId()),
                new ComissaoRequest(apartamento.getId(), padrao.getId()))));
        limpar();

        servico.atualizar(criado.id(), requisicao("Nathan Lima", CPF_NATHAN, null,
                List.of(new ComissaoRequest(enfermaria.getId(), especial.getId()))));
        limpar();

        assertThat(servico.editar(criado.id()).comissoes()).singleElement().satisfies(comissao -> {
            assertThat(comissao.planoId()).isEqualTo(enfermaria.getId());
            assertThat(comissao.tabelaComissaoNome()).isEqualTo("Especial");
        });
    }

    @Test
    void vinculoAntigoDeveFicarMesmoComATabelaInativada() {
        Plano plano = plano("Regional Enf", true);
        TabelaComissao tabela = tabelaComissao("Padrão Unimed", true);
        VendedorResponse criado = servico.criar(requisicao("Nathan Lima", CPF_NATHAN, null,
                List.of(new ComissaoRequest(plano.getId(), tabela.getId()))));
        tabela.setAtivo(false);
        tabelaComissaoRepository.save(tabela);
        limpar();

        servico.atualizar(criado.id(), requisicao("Nathan Lima", CPF_NATHAN, null,
                List.of(new ComissaoRequest(plano.getId(), tabela.getId()))));
        limpar();

        assertThat(servico.editar(criado.id()).comissoes()).hasSize(1);
    }

    private Plano plano(String nome, boolean ativo) {
        Operadora operadora = operadoraRepository.findAll().stream().findFirst()
                .orElseGet(() -> operadoraRepository.save(Operadora.builder()
                        .ativo(true).cnpj("11222333000181").codigoAns("301000").nome("Unimed Vitória").build()));
        return planoRepository.save(Plano.builder()
                .acomodacao(Acomodacao.ENFERMARIA)
                .ativo(ativo)
                .codigoAns(String.valueOf(Math.abs(nome.hashCode()) % 1_000_000_000))
                .nome(nome)
                .operadora(operadora)
                .build());
    }

    private TabelaComissao tabelaComissao(String nome, boolean ativo) {
        return tabelaComissaoRepository.save(TabelaComissao.builder()
                .ativo(ativo)
                .nome(nome)
                .vigenciaInicio(LocalDate.of(2027, 1, 1))
                .build());
    }

    private VendedorRequest requisicao(String nome, String cpf, Long bancoId) {
        return requisicao(nome, cpf, bancoId, List.of());
    }

    private VendedorRequest requisicao(String nome, String cpf, Long bancoId, List<ComissaoRequest> comissoes) {
        return new VendedorRequest("1234", true, bancoId, comissoes, "56789-0", cpf, "nathan@exemplo.com", nome,
                "nathan@exemplo.com", "(27) 99999-8888");
    }

    private void limpar() {
        entityManager.flush();
        entityManager.clear();
    }
}
