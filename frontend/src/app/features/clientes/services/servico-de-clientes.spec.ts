import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ServicoDeClientes } from './servico-de-clientes';

describe('ServicoDeClientes', () => {
  let controlador: HttpTestingController;
  let servico: ServicoDeClientes;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    controlador = TestBed.inject(HttpTestingController);
    servico = TestBed.inject(ServicoDeClientes);
  });

  afterEach(() => {
    controlador.verify();
  });

  it('listar deve mandar paginação de 100 e o termo preenchido', async () => {
    const resposta = firstValueFrom(servico.listar({ apenasAtivos: true, termo: ' mari ' }, 0));

    const requisicao = controlador.expectOne((pedido) => pedido.url === '/clientes');
    expect(requisicao.request.params.get('size')).toBe('100');
    expect(requisicao.request.params.get('termo')).toBe('mari');
    requisicao.flush({ conteudo: [], pagina: 0, tamanho: 100, total: 0, ultima: true });
    await resposta;
  });

  it('editar, excluir e a busca de CEP devem chamar os caminhos certos', async () => {
    const edicao = firstValueFrom(servico.editar(7));
    controlador.expectOne('/clientes/7/editar').flush({ id: 7 });
    await edicao;

    const exclusao = firstValueFrom(servico.excluir(7));
    const remocao = controlador.expectOne('/clientes/7');
    expect(remocao.request.method).toBe('DELETE');
    remocao.flush(null);
    await exclusao;

    const cep = firstValueFrom(servico.buscarCep('01310100'));
    controlador.expectOne('/enderecos/cep/01310100').flush({ cep: '01310100' });
    await cep;
  });
});
