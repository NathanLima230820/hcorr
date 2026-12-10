import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { PerfilAcessoRequisicao } from '../models/perfil-acesso';
import { ServicoDePerfisAcesso } from './servico-de-perfis-acesso';

const CORPO: PerfilAcessoRequisicao = {
  ativo: true,
  nome: 'Vendedor',
  permissoes: [
    { alteracao: false, exclusao: false, inclusao: true, leitura: true, menu: 'PLANOS' },
  ],
};

describe('ServicoDePerfisAcesso', () => {
  let controlador: HttpTestingController;
  let servico: ServicoDePerfisAcesso;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    controlador = TestBed.inject(HttpTestingController);
    servico = TestBed.inject(ServicoDePerfisAcesso);
  });

  afterEach(() => {
    controlador.verify();
  });

  it('listar deve mandar paginação de 100 e o termo preenchido', async () => {
    const resposta = firstValueFrom(servico.listar({ apenasAtivos: true, termo: ' vend ' }, 1));

    const requisicao = controlador.expectOne((pedido) => pedido.url === '/perfis-acesso');
    expect(requisicao.request.params.get('size')).toBe('100');
    expect(requisicao.request.params.get('page')).toBe('1');
    expect(requisicao.request.params.get('termo')).toBe('vend');
    requisicao.flush({ conteudo: [], pagina: 1, tamanho: 100, total: 0, ultima: true });
    await resposta;
  });

  it('editar, criar, atualizar e excluir devem usar os verbos certos', async () => {
    const edicao = firstValueFrom(servico.editar(5));
    controlador.expectOne('/perfis-acesso/5/editar').flush({ ...CORPO, id: 5 });
    await edicao;

    const criacao = firstValueFrom(servico.criar(CORPO));
    const post = controlador.expectOne((pedido) => pedido.method === 'POST');
    expect(post.request.body).toEqual(CORPO);
    post.flush({ ativo: true, id: 5, nome: 'Vendedor' });
    await criacao;

    const atualizacao = firstValueFrom(servico.atualizar(5, CORPO));
    const put = controlador.expectOne((pedido) => pedido.method === 'PUT');
    expect(put.request.url).toBe('/perfis-acesso/5');
    put.flush({ ativo: true, id: 5, nome: 'Vendedor' });
    await atualizacao;

    const exclusao = firstValueFrom(servico.excluir(5));
    const remocao = controlador.expectOne((pedido) => pedido.method === 'DELETE');
    expect(remocao.request.url).toBe('/perfis-acesso/5');
    remocao.flush(null);
    await exclusao;
  });
});
