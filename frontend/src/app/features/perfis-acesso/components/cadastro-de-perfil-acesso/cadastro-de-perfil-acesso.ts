import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAbas } from '../../../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { MENUS, Menu } from '../../../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import {
  OperacaoDaPermissao,
  PerfilAcessoEdicao,
  PerfilAcessoRequisicao,
  Permissao,
} from '../../models/perfil-acesso';
import { ServicoDePerfisAcesso } from '../../services/servico-de-perfis-acesso';

interface ColunaDaPermissao {
  readonly operacao: OperacaoDaPermissao;
  readonly titulo: string;
}

type ResumoDaColuna = 'algumas' | 'nenhuma' | 'todas';

interface LinhaDaPermissao {
  readonly permissao: Permissao;
  readonly titulo: string;
}

const COLUNAS: readonly ColunaDaPermissao[] = [
  { operacao: 'leitura', titulo: 'Leitura' },
  { operacao: 'inclusao', titulo: 'Inclusão' },
  { operacao: 'alteracao', titulo: 'Alteração' },
  { operacao: 'exclusao', titulo: 'Exclusão' },
];

function vazia(menu: Menu): Permissao {
  return { alteracao: false, exclusao: false, inclusao: false, leitura: false, menu };
}

@Component({
  imports: [FormField],
  selector: 'hcorr-cadastro-de-perfil-acesso',
  templateUrl: './cadastro-de-perfil-acesso.html',
})
export class CadastroDePerfilAcesso implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDePerfisAcesso = inject(ServicoDePerfisAcesso);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  readonly aoSalvar = input<() => void>();
  readonly id = input<number>();
  readonly idDaAba = input.required<string>();

  protected readonly colunas = COLUNAS;

  protected readonly dados = signal({ ativo: true, nome: '' });

  protected readonly formulario = form(this.dados, (caminho) => {
    required(caminho.nome);
    maxLength(caminho.nome, 60);
  });

  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly permissoes = signal<readonly Permissao[]>(
    MENUS.map(({ menu }) => vazia(menu)),
  );
  protected readonly salvando = signal(false);

  protected readonly edicao = computed(() => this.id() !== undefined);

  protected readonly podeSalvar = computed(() =>
    this.servicoDePermissoes.pode('PERFIS_ACESSO', this.edicao() ? 'ALTERACAO' : 'INCLUSAO'),
  );

  protected readonly titulo = computed(() => {
    if (!this.edicao()) {
      return 'Novo perfil de acesso';
    }
    return this.podeSalvar() ? 'Editar perfil de acesso' : 'Visualizar perfil de acesso';
  });

  protected readonly linhas = computed<readonly LinhaDaPermissao[]>(() =>
    this.permissoes().map((permissao) => ({
      permissao,
      titulo: MENUS.find(({ menu }) => menu === permissao.menu)?.titulo ?? permissao.menu,
    })),
  );

  protected readonly resumoDasColunas = computed(() => {
    const permissoes = this.permissoes();
    const resumo = {} as Record<OperacaoDaPermissao, ResumoDaColuna>;
    for (const { operacao } of COLUNAS) {
      const marcadas = permissoes.filter((permissao) => permissao[operacao]).length;
      resumo[operacao] =
        marcadas === 0 ? 'nenhuma' : marcadas === permissoes.length ? 'todas' : 'algumas';
    }
    return resumo;
  });

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }

    this.carregando.set(true);
    this.servicoDePerfisAcesso.editar(id).subscribe({
      next: (perfil) => {
        this.preencher(perfil);
        this.carregando.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregando.set(false);
      },
    });
  }

  protected aoMarcarColuna(operacao: OperacaoDaPermissao, evento: Event): void {
    const marcado = (evento.target as HTMLInputElement).checked;
    this.permissoes.update((atuais) =>
      atuais.map((permissao) => ({ ...permissao, [operacao]: marcado })),
    );
  }

  protected idDo(menu: Menu, operacao: OperacaoDaPermissao): string {
    return `permissao-${menu}-${operacao}`;
  }

  protected aoMarcar(menu: Menu, operacao: OperacaoDaPermissao, evento: Event): void {
    const marcado = (evento.target as HTMLInputElement).checked;
    this.permissoes.update((atuais) =>
      atuais.map((permissao) =>
        permissao.menu === menu ? { ...permissao, [operacao]: marcado } : permissao,
      ),
    );
  }

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();
    if (!this.podeSalvar()) {
      return;
    }

    this.formulario().markAsTouched();
    this.erro.set(null);

    if (this.formulario().invalid()) {
      return;
    }

    this.salvando.set(true);
    try {
      const id = this.id();
      const requisicao = this.montarRequisicao();

      if (id === undefined) {
        await firstValueFrom(this.servicoDePerfisAcesso.criar(requisicao));
      } else {
        await firstValueFrom(this.servicoDePerfisAcesso.atualizar(id, requisicao));
      }

      this.aoSalvar()?.();
      this.servicoDeAvisos.sucesso('Perfil de acesso salvo com sucesso!');
      this.servicoDeAbas.fechar(this.idDaAba());
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível salvar!');
    } finally {
      this.salvando.set(false);
    }
  }

  protected cancelar(): void {
    this.servicoDeAbas.fechar(this.idDaAba());
  }

  private preencher(perfil: PerfilAcessoEdicao): void {
    this.dados.set({ ativo: perfil.ativo, nome: perfil.nome });
    this.permissoes.set(
      MENUS.map(
        ({ menu }) => perfil.permissoes.find((permissao) => permissao.menu === menu) ?? vazia(menu),
      ),
    );
  }

  private montarRequisicao(): PerfilAcessoRequisicao {
    const dados = this.dados();
    return { ativo: dados.ativo, nome: dados.nome.trim(), permissoes: this.permissoes() };
  }
}
