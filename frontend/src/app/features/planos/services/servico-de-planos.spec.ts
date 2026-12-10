import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { PlanoRequisicao } from '../models/plano';
import { ServicoDePlanos } from './servico-de-planos';

const PAGINA = { conteudo: [], pagina: 0, tamanho: 100, total: 0, ultima: true };

const CORPO: PlanoRequisicao = {
  acomodacao: 'APARTAMENTO',
  ativo: true,
  codigoAns: '471234561',
  nome: 'Essencial',
  operadoraId: 1,
};

const SALVO = { ...CORPO, id: 5 };

describe('ServicoDePlanos', () => {
  let controlador: HttpTestingController;
  let servico: ServicoDePlanos;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    controlador = TestBed.inject(HttpTestingController);
    servico = TestBed.inject(ServicoDePlanos);
  });

  afterEach(() => {
    controlador.verify();
  });

  it('listar deve mandar paginação de 100 e não mandar termo vazio', async () => {
    const resposta = firstValueFrom(servico.listar({ apenasAtivos: true, termo: ' ' }, 0));

    const requisicao = controlador.expectOne((pedido) => pedido.url === '/planos');
    expect(requisicao.request.params.get('size')).toBe('100');
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    expect(requisicao.request.params.has('termo')).toBe(false);
    requisicao.flush(PAGINA);
    await resposta;
  });

  it('operadoras deve buscar a seleção de operadoras ativas', async () => {
    const resposta = firstValueFrom(servico.operadoras());

    const requisicao = controlador.expectOne('/operadoras/selecao');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush([{ id: 1, nome: 'Unimed Nacional' }]);

    expect(await resposta).toEqual([{ id: 1, nome: 'Unimed Nacional' }]);
  });

  it('editar deve chamar o endpoint de edição', async () => {
    const resposta = firstValueFrom(servico.editar(5));

    controlador.expectOne('/planos/5/editar').flush({ ...SALVO, operadoraNome: 'Unimed Nacional' });
    await resposta;
  });

  it('criar deve usar POST e atualizar deve usar PUT', async () => {
    const criacao = firstValueFrom(servico.criar(CORPO));
    const post = controlador.expectOne((pedido) => pedido.method === 'POST');
    expect(post.request.url).toBe('/planos');
    expect(post.request.body).toEqual(CORPO);
    post.flush(SALVO);
    await criacao;

    const atualizacao = firstValueFrom(servico.atualizar(5, CORPO));
    const put = controlador.expectOne('/planos/5');
    expect(put.request.method).toBe('PUT');
    put.flush(SALVO);
    await atualizacao;
  });

  it('excluir deve usar DELETE', async () => {
    const resposta = firstValueFrom(servico.excluir(5));

    const requisicao = controlador.expectOne('/planos/5');
    expect(requisicao.request.method).toBe('DELETE');
    requisicao.flush(null);
    await resposta;
  });
});
