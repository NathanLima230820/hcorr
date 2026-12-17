package com.hcorr.features.clientes.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.common.entity.Cliente;
import com.hcorr.common.entity.Sexo;
import com.hcorr.common.entity.TipoDePessoa;
import com.hcorr.common.repository.ClienteRepository;
import com.hcorr.common.repository.VendedorRepository;
import com.hcorr.features.clientes.dto.request.ClienteRequest;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.UsuarioAutenticado;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ServicoDeClienteTest {

    private static final Clock HOJE =
            Clock.fixed(Instant.parse("2026-12-10T12:00:00Z"), ZoneId.of("America/Sao_Paulo"));

    @Mock
    private ClienteRepository clienteRepository;

    private ServicoDeCliente servicoDeCliente;

    @Mock
    private UsuarioAutenticado usuarioAutenticado;

    @Mock
    private VendedorRepository vendedorRepository;

    @BeforeEach
    void preparar() {
        servicoDeCliente = new ServicoDeCliente(clienteRepository, HOJE, usuarioAutenticado, vendedorRepository);
        given(clienteRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));
    }

    @Test
    void pessoaFisicaDeveGravarComCpfLimpoEOsCamposDela() {
        servicoDeCliente.criar(fisica("529.982.247-25", LocalDate.of(1990, 5, 10), Sexo.FEMININO));

        Cliente salvo = capturarSalvo();
        assertThat(salvo.getDocumento()).isEqualTo("52998224725");
        assertThat(salvo.getTipo()).isEqualTo(TipoDePessoa.PESSOA_FISICA);
        assertThat(salvo.getSexo()).isEqualTo(Sexo.FEMININO);
        assertThat(salvo.getNomeFantasia()).isNull();
        assertThat(salvo.getTelefone()).isEqualTo("1133334444");
        assertThat(salvo.getCep()).isEqualTo("01310100");
        assertThat(salvo.getUf()).isEqualTo("SP");
    }

    @Test
    void pessoaJuridicaDeveLimparOsCamposDePessoaFisica() {
        servicoDeCliente.criar(new ClienteRequest(true, null, null, null, null, null, LocalDate.of(1990, 1, 1),
                "11.222.333/0001-81", null, null, " Acme Ltda ", " Joana ", " Mercado Acme ", null,
                Sexo.MASCULINO, null, TipoDePessoa.PESSOA_JURIDICA, null));

        Cliente salvo = capturarSalvo();
        assertThat(salvo.getDocumento()).isEqualTo("11222333000181");
        assertThat(salvo.getNome()).isEqualTo("Acme Ltda");
        assertThat(salvo.getNomeFantasia()).isEqualTo("Mercado Acme");
        assertThat(salvo.getNomeContato()).isEqualTo("Joana");
        assertThat(salvo.getDataNascimento()).isNull();
        assertThat(salvo.getSexo()).isNull();
    }

    @Test
    void cpfInvalidoDeveSerErroDeNegocio() {
        assertErro(fisica("52998224726", LocalDate.of(1990, 5, 10), Sexo.FEMININO), "Informe um CPF válido!");
    }

    @Test
    void cnpjNoLugarDeCpfDeveSerErroDeNegocio() {
        assertErro(fisica("11222333000181", LocalDate.of(1990, 5, 10), Sexo.FEMININO), "Informe um CPF válido!");
    }

    @Test
    void cnpjInvalidoDeveSerErroDeNegocio() {
        assertErro(new ClienteRequest(true, null, null, null, null, null, null, "11222333000182", null, null,
                "Acme", null, null, null, null, null, TipoDePessoa.PESSOA_JURIDICA, null), "Informe um CNPJ válido!");
    }

    @Test
    void documentoRepetidoDeveSerErroDeNegocio() {
        given(clienteRepository.contarPorDocumento("52998224725", null)).willReturn(1L);

        assertErro(fisica("52998224725", LocalDate.of(1990, 5, 10), Sexo.FEMININO),
                "Já existe cliente com este CPF ou CNPJ!");
    }

    @Test
    void pessoaFisicaSemNascimentoOuSemSexoDeveSerErroDeNegocio() {
        assertErro(fisica("52998224725", null, Sexo.FEMININO), "Informe a data de nascimento!");
        assertErro(fisica("52998224725", LocalDate.of(1990, 5, 10), null), "Selecione o sexo!");
    }

    @Test
    void nascimentoNoFuturoDeveSerErroDeNegocio() {
        assertErro(fisica("52998224725", LocalDate.of(2026, 12, 11), Sexo.FEMININO),
                "A data de nascimento não pode ser no futuro!");
    }

    @Test
    void telefoneCepEUfForaDoPadraoDevemSerErroDeNegocio() {
        assertErro(comContato("123", null, null), "O telefone deve ter DDD e número!");
        assertErro(comContato(null, "0131", null), "O CEP deve ter 8 dígitos!");
        assertErro(comContato(null, null, "XX"), "Informe uma UF válida!");
    }

    @Test
    void atualizarIdInexistenteDeveSerRecursoNaoEncontrado() {
        given(clienteRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDeCliente.atualizar(99L,
                fisica("52998224725", LocalDate.of(1990, 5, 10), Sexo.FEMININO)))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Cliente não encontrado!");
    }

    @Test
    void atualizarDeveIgnorarOProprioClienteNaChecagemDeDocumento() {
        given(clienteRepository.findById(7L)).willReturn(Optional.of(Cliente.builder().id(7L).build()));

        servicoDeCliente.atualizar(7L, fisica("52998224725", LocalDate.of(1990, 5, 10), Sexo.FEMININO));

        verify(clienteRepository).contarPorDocumento("52998224725", 7L);
    }

    @Test
    void excluirDeveApagarDoBanco() {
        Cliente cliente = Cliente.builder().id(7L).build();
        given(clienteRepository.findById(7L)).willReturn(Optional.of(cliente));

        servicoDeCliente.excluir(7L);

        verify(clienteRepository).delete(cliente);
    }

    private void assertErro(ClienteRequest requisicao, String mensagem) {
        assertThatThrownBy(() -> servicoDeCliente.criar(requisicao))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage(mensagem);
        verify(clienteRepository, never()).save(any());
    }

    private Cliente capturarSalvo() {
        ArgumentCaptor<Cliente> capturado = ArgumentCaptor.forClass(Cliente.class);
        verify(clienteRepository).save(capturado.capture());
        return capturado.getValue();
    }

    private ClienteRequest fisica(String cpf, LocalDate nascimento, Sexo sexo) {
        return new ClienteRequest(true, "Bela Vista", null, "01310-100", "São Paulo", null, nascimento, cpf,
                "mariana@exemplo.com.br", "Avenida Paulista", "Mariana Souza", "Contato", "Fantasia", "1000",
                sexo, "(11) 3333-4444", TipoDePessoa.PESSOA_FISICA, "sp");
    }

    private ClienteRequest comContato(String telefone, String cep, String uf) {
        return new ClienteRequest(true, null, null, cep, null, null, LocalDate.of(1990, 5, 10), "52998224725",
                null, null, "Mariana Souza", null, null, null, Sexo.FEMININO, telefone,
                TipoDePessoa.PESSOA_FISICA, uf);
    }
}
