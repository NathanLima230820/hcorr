package com.hcorr.features.portal;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.common.entity.Cliente;
import com.hcorr.common.entity.TipoDePessoa;
import com.hcorr.common.entity.Usuario;
import com.hcorr.common.entity.Vendedor;
import com.hcorr.common.repository.ClienteRepository;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.common.repository.VendedorRepository;
import com.hcorr.shared.security.ServicoDeToken;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.client.RestClient;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class PortalIntegracaoTest {

    private static final String CLIENTE_PF = """
            {"ativo":true,"dataNascimento":"1990-05-10","documento":"52998224725","nome":"Mariana Souza",
            "sexo":"FEMININO","tipo":"PESSOA_FISICA"}""";

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private PasswordEncoder codificadorDeSenha;

    @Autowired
    private PerfilAcessoRepository perfilAcessoRepository;

    @LocalServerPort
    private int porta;

    @Autowired
    private ServicoDeToken servicoDeToken;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private VendedorRepository vendedorRepository;

    @BeforeEach
    @AfterEach
    void limpar() {
        clienteRepository.deleteAll();
        vendedorRepository.deleteAll();
        usuarioRepository.deleteAll();
    }

    @Test
    void loginDoPortalDeveAceitarSoVendedor() {
        Vendedor vendedor = vendedor("nlima", "11144477735");
        vendedor.getUsuario().setTrocarSenha(true);
        usuarioRepository.save(vendedor.getUsuario());
        usuarioRepository.save(Usuario.builder()
                .ativo(true)
                .login("admin")
                .nome("Administrador")
                .perfilAcesso(perfilAcessoRepository.buscarAdministrador().orElseThrow())
                .senha(codificadorDeSenha.encode("admin123"))
                .build());

        ResponseEntity<String> doVendedor = chamar(HttpMethod.POST, "/api/portal/autenticacao/login", null, """
                {"login":"nlima","senha":"padrao123"}""");
        ResponseEntity<String> doAdmin = chamar(HttpMethod.POST, "/api/portal/autenticacao/login", null, """
                {"login":"admin","senha":"admin123"}""");
        ResponseEntity<String> noHcorr = chamar(HttpMethod.POST, "/api/autenticacao/login", null, """
                {"login":"nlima","senha":"padrao123"}""");

        assertThat(doVendedor.getStatusCode().value()).isEqualTo(200);
        assertThat(doVendedor.getBody()).contains("\"trocarSenha\":true").contains("\"token\"");
        assertThat(doAdmin.getStatusCode().value()).isEqualTo(401);
        assertThat(doAdmin.getBody()).contains("Este acesso é só para vendedores!");
        assertThat(noHcorr.getBody()).contains("Vendedor acessa pelo site do vendedor!");
    }

    @Test
    void vendedorDeveVerECadastrarSoOsProprios() {
        Vendedor nathan = vendedor("nlima", "11144477735");
        Vendedor outro = vendedor("osouza", "39053344705");
        Cliente doOutro = clienteRepository.save(Cliente.builder()
                .ativo(true).documento("16899535009").nome("Cliente do Outro")
                .tipo(TipoDePessoa.PESSOA_FISICA).vendedor(outro).build());
        String token = servicoDeToken.gerar("nlima", List.of());

        assertThat(chamar(HttpMethod.POST, "/api/portal/clientes", token, CLIENTE_PF).getStatusCode().value())
                .isEqualTo(201);

        ResponseEntity<String> lista = chamar(HttpMethod.GET, "/api/portal/clientes", token, null);
        assertThat(lista.getBody()).contains("Mariana Souza").doesNotContain("Cliente do Outro");
        assertThat(status(HttpMethod.GET, "/api/portal/clientes/" + doOutro.getId() + "/editar", token))
                .isEqualTo(404);
        assertThat(clienteRepository.findAll()).filteredOn(cliente -> cliente.getNome().equals("Mariana Souza"))
                .singleElement()
                .satisfies(cliente -> assertThat(cliente.getVendedor().getId()).isEqualTo(nathan.getId()));
    }

    @Test
    void vendedorNaoDeveAcessarOHcorrEUsuarioDoHcorrNaoDeveAcessarOPortal() {
        vendedor("nlima", "11144477735");
        String doVendedor = servicoDeToken.gerar("nlima", List.of());
        usuarioRepository.save(Usuario.builder()
                .ativo(true)
                .login("admin")
                .nome("Administrador")
                .perfilAcesso(perfilAcessoRepository.buscarAdministrador().orElseThrow())
                .senha("hash")
                .build());
        String doAdmin = servicoDeToken.gerar("admin", List.of());

        assertThat(status(HttpMethod.GET, "/api/clientes", doVendedor)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/vendedores", doVendedor)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/bancos/selecao", doVendedor)).isEqualTo(200);
        assertThat(status(HttpMethod.GET, "/api/portal/clientes", doAdmin)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/portal/meus-dados/editar", doAdmin)).isEqualTo(403);
    }

    @Test
    void meusDadosDeveLerESalvarSoOsCamposLiberados() {
        vendedor("nlima", "11144477735");
        String token = servicoDeToken.gerar("nlima", List.of());

        ResponseEntity<String> salvo = chamar(HttpMethod.PUT, "/api/portal/meus-dados", token, """
                {"agencia":"1234","conta":"56789-0","email":"nathan@exemplo.com","pix":"chave",
                "telefone":"(27) 99999-8888","nome":"Outro Nome","cpf":"39053344705"}""");

        assertThat(salvo.getStatusCode().value()).isEqualTo(200);
        assertThat(salvo.getBody()).contains("\"pix\":\"chave\"").contains("\"telefone\":\"27999998888\"");
        Vendedor atual = vendedorRepository.buscarPorLogin("nlima").orElseThrow();
        assertThat(atual.getNome()).isEqualTo("Nathan Lima");
        assertThat(atual.getCpf()).isEqualTo("11144477735");
    }

    @Test
    void trocaPendenteDeveBarrarOPortalAteTrocar() {
        Vendedor vendedor = vendedor("nlima", "11144477735");
        vendedor.getUsuario().setTrocarSenha(true);
        usuarioRepository.save(vendedor.getUsuario());
        String token = servicoDeToken.gerar("nlima", List.of());

        assertThat(status(HttpMethod.GET, "/api/portal/clientes", token)).isEqualTo(403);
        assertThat(chamar(HttpMethod.POST, "/api/autenticacao/trocar-senha", token, """
                {"novaSenha":"minha1234","senhaAtual":"padrao123"}""").getStatusCode().value()).isEqualTo(204);
        assertThat(status(HttpMethod.GET, "/api/portal/clientes", token)).isEqualTo(200);
    }

    private Vendedor vendedor(String login, String cpf) {
        Usuario usuario = usuarioRepository.save(Usuario.builder()
                .ativo(true)
                .login(login)
                .nome("Nathan Lima")
                .perfilAcesso(perfilAcessoRepository.buscarVendedor().orElseThrow())
                .senha(codificadorDeSenha.encode("padrao123"))
                .build());
        return vendedorRepository.save(Vendedor.builder()
                .ativo(true)
                .cpf(cpf)
                .nome("Nathan Lima")
                .usuario(usuario)
                .build());
    }

    private int status(HttpMethod metodo, String caminho, String token) {
        return chamar(metodo, caminho, token, null).getStatusCode().value();
    }

    private ResponseEntity<String> chamar(HttpMethod metodo, String caminho, String token, String corpo) {
        RestClient.RequestBodySpec especificacao = RestClient.create("http://localhost:" + porta)
                .method(metodo)
                .uri(caminho);
        if (token != null) {
            especificacao = especificacao.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        }
        if (corpo != null) {
            especificacao = especificacao.contentType(MediaType.APPLICATION_JSON).body(corpo);
        }
        return especificacao
                .retrieve()
                .onStatus(status -> true, (requisicao, resposta) -> {
                })
                .toEntity(String.class);
    }
}
