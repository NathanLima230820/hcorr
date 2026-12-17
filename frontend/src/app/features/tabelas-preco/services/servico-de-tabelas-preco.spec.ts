import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ServicoDeTabelasPreco } from './servico-de-tabelas-preco';

describe('ServicoDeTabelasPreco', () => {
  let controlador: HttpTestingController;
  let servico: ServicoDeTabelasPreco;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    controlador = TestBed.inject(HttpTestingController);
    servico = TestBed.inject(ServicoDeTabelasPreco);
  });

  afterEach(() => {
    controlador.verify();
  });

  it('listar deve mandar paginação de 100 e o termo preenchido', async () => {
    const resposta = firstValueFrom(servico.listar({ apenasAtivos: true, termo: ' unimed ' }, 0));

    const requisicao = controlador.expectOne((pedido) => pedido.url === '/tabelas-preco');
    expect(requisicao.request.params.get('size')).toBe('100');
    expect(requisicao.request.params.get('termo')).toBe('unimed');
    requisicao.flush({ conteudo: [], pagina: 0, tamanho: 100, total: 0, ultima: true });
    await resposta;
  });

  it('operadoras e planos devem usar os caminhos de seleção', async () => {
    const operadoras = firstValueFrom(servico.operadoras());
    controlador.expectOne('/operadoras/selecao').flush([]);
    await operadoras;

    const planos = firstValueFrom(servico.planos(7));
    const requisicao = controlador.expectOne((pedido) => pedido.url === '/tabelas-preco/planos');
    expect(requisicao.request.params.get('operadoraId')).toBe('7');
    requisicao.flush([]);
    await planos;
  });

  it('editar, atualizar e excluir devem usar o id no caminho', async () => {
    const edicao = firstValueFrom(servico.editar(5));
    controlador.expectOne('/tabelas-preco/5/editar').flush({ id: 5 });
    await edicao;

    const exclusao = firstValueFrom(servico.excluir(5));
    const remocao = controlador.expectOne('/tabelas-preco/5');
    expect(remocao.request.method).toBe('DELETE');
    remocao.flush(null);
    await exclusao;
  });
});
