import { TestBed } from '@angular/core/testing';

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

  it('deve mostrar só o Início e os menus com acesso', async () => {
    const elemento = await montarCom(['PLANOS:ACESSO', 'USUARIOS:LEITURA']);

    expect(itens(elemento)).toEqual(['Início', 'Planos']);
  });

  it('com todos os acessos deve mostrar todos os menus', async () => {
    const elemento = await montarCom([
      'OPERADORAS:ACESSO',
      'PERFIS_ACESSO:ACESSO',
      'PLANOS:ACESSO',
      'USUARIOS:ACESSO',
    ]);

    expect(itens(elemento)).toEqual([
      'Início',
      'Operadoras',
      'Perfis de acesso',
      'Planos',
      'Usuários',
    ]);
  });
});
