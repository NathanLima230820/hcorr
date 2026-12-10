import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ServicoDeUsuarios } from './servico-de-usuarios';

const PAGINA = { conteudo: [], pagina: 0, tamanho: 100, total: 0, ultima: true };

describe('ServicoDeUsuarios', () => {
  let controlador: HttpTestingController;
  let servico: ServicoDeUsuarios;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    controlador = TestBed.inject(HttpTestingController);
    servico = TestBed.inject(ServicoDeUsuarios);
  });

  afterEach(() => {
    controlador.verify();
  });

  it('listar deve mandar paginação de 100 e não mandar termo vazio', async () => {
    const resposta = firstValueFrom(servico.listar({ apenasAtivos: false, termo: '   ' }, 0));

    const requisicao = controlador.expectOne((pedido) => pedido.url === '/usuarios');
    expect(requisicao.request.params.get('size')).toBe('100');
    expect(requisicao.request.params.get('page')).toBe('0');
    expect(requisicao.request.params.get('apenasAtivos')).toBe('false');
    expect(requisicao.request.params.has('termo')).toBe(false);
    requisicao.flush(PAGINA);
    await resposta;
  });

  it('listar deve mandar termo e apenasAtivos quando preenchidos', async () => {
    const resposta = firstValueFrom(servico.listar({ apenasAtivos: true, termo: ' nathan ' }, 2));

    const requisicao = controlador.expectOne((pedido) => pedido.url === '/usuarios');
    expect(requisicao.request.params.get('termo')).toBe('nathan');
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    expect(requisicao.request.params.get('page')).toBe('2');
    requisicao.flush(PAGINA);
    await resposta;
  });

  it('editar deve chamar o endpoint de edição', async () => {
    const resposta = firstValueFrom(servico.editar(7));

    const requisicao = controlador.expectOne('/usuarios/7/editar');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush({ ativo: true, cpf: null, id: 7, login: 'nathan', nome: 'Nathan' });
    await resposta;
  });

  it('criar deve usar POST', async () => {
    const corpo = {
      ativo: true,
      cpf: null,
      login: 'nathan',
      nome: 'Nathan',
      perfilAcessoId: 3,
      senha: 'segredo123',
    };
    const resposta = firstValueFrom(servico.criar(corpo));

    const requisicao = controlador.expectOne('/usuarios');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual(corpo);
    requisicao.flush({ ativo: true, cpf: null, id: 7, login: 'nathan', nome: 'Nathan' });
    await resposta;
  });

  it('perfis deve buscar a seleção de perfis de acesso', async () => {
    const resposta = firstValueFrom(servico.perfis());

    controlador.expectOne('/perfis-acesso/selecao').flush([{ id: 3, nome: 'Vendedor' }]);

    expect(await resposta).toEqual([{ id: 3, nome: 'Vendedor' }]);
  });

  it('atualizar deve usar PUT com o id no caminho', async () => {
    const corpo = { ativo: true, cpf: null, login: 'nathan', nome: 'Nathan', perfilAcessoId: 3 };
    const resposta = firstValueFrom(servico.atualizar(7, corpo));

    const requisicao = controlador.expectOne('/usuarios/7');
    expect(requisicao.request.method).toBe('PUT');
    requisicao.flush({ ativo: true, cpf: null, id: 7, login: 'nathan', nome: 'Nathan' });
    await resposta;
  });

  it('excluir deve usar DELETE', async () => {
    const resposta = firstValueFrom(servico.excluir(7));

    const requisicao = controlador.expectOne('/usuarios/7');
    expect(requisicao.request.method).toBe('DELETE');
    requisicao.flush(null);
    await resposta;
  });
});
