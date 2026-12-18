import { TestBed } from '@angular/core/testing';

import { ServicoDeAbas } from '../../core/abas/servico-de-abas';
import { Menu, Operacao } from '../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { MenuLateral } from './menu-lateral';

describe('MenuLateral', () => {
  async function montarCom(concedidas: string[]): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [MenuLateral],
      providers: [
        {
          provide: ServicoDePermissoes,
          useValue: {
            pode: (menu: Menu, operacao: Operacao) => concedidas.includes(`${menu}:${operacao}`),
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(MenuLateral);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  function itens(elemento: HTMLElement): string[] {
    return [...elemento.querySelectorAll('nav button')].map(
      (botao) => botao.textContent?.trim() ?? '',
    );
  }

  it('deve ser um cartão flutuante, sem o nome do sistema', async () => {
    const elemento = await montarCom(['PLANOS:ACESSO']);

    const cartao = elemento.querySelector('aside') as HTMLElement;
    expect(cartao.className).toContain('rounded-lg');
    expect(cartao.className).toContain('shadow-sm');
    expect(cartao.className).toContain('border');
    expect(elemento.textContent).not.toContain('HCorr');
  });

  it('deve destacar o item da aba ativa, inclusive numa aba de edição dele', async () => {
    const elemento = await montarCom(['PLANOS:ACESSO', 'USUARIOS:ACESSO']);
    const servicoDeAbas = TestBed.inject(ServicoDeAbas);
    const fixture = TestBed.createComponent(MenuLateral);

    const definicaoFalsa = (id: string) => ({
      carregar: () => Promise.resolve(class {}),
      id,
      titulo: id,
    });

    await servicoDeAbas.abrir(definicaoFalsa('usuarios-editar'), { id: 'usuarios-editar-7' });
    await fixture.whenStable();

    const ativos = () =>
      [...(fixture.nativeElement as HTMLElement).querySelectorAll('[aria-current="page"]')].map(
        (botao) => botao.textContent?.trim(),
      );
    expect(ativos()).toEqual(['Usuários']);
    const usuarios = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('nav button'),
    ].find((botao) => botao.textContent?.trim() === 'Usuários') as HTMLElement;
    expect(usuarios.className).toContain('bg-destaque');

    await servicoDeAbas.abrir(definicaoFalsa('planos'));
    await fixture.whenStable();
    expect(ativos()).toEqual(['Planos']);

    await servicoDeAbas.abrir(definicaoFalsa('inicio'));
    await fixture.whenStable();
    expect(ativos()).toEqual([]);
    expect(elemento).toBeTruthy();
  });

  it('deve mostrar só os menus com acesso e nunca o Início', async () => {
    const elemento = await montarCom(['PLANOS:ACESSO', 'USUARIOS:LEITURA']);

    expect(itens(elemento)).toEqual(['Planos']);
  });

  it('com todos os acessos deve mostrar todos os menus', async () => {
    const elemento = await montarCom([
      'BANCOS:ACESSO',
      'CLIENTES:ACESSO',
      'OPERADORAS:ACESSO',
      'PARAMETROS_GERAIS:ACESSO',
      'PERFIS_ACESSO:ACESSO',
      'PLANOS:ACESSO',
      'TABELAS_COMISSAO:ACESSO',
      'TABELAS_PRECO:ACESSO',
      'USUARIOS:ACESSO',
      'VENDEDORES:ACESSO',
    ]);

    expect(itens(elemento)).toEqual([
      'Bancos',
      'Clientes',
      'Operadoras',
      'Parâmetros gerais',
      'Perfis de acesso',
      'Planos',
      'Tabelas de comissão',
      'Tabelas de preço',
      'Usuários',
      'Vendedores',
    ]);
  });
});
