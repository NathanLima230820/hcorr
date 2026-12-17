import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAbas } from '../../../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { BancoRequisicao } from '../../models/banco';
import { ServicoDeBancos } from '../../services/servico-de-bancos';

const CODIGO_INVALIDO = 'O código do banco deve ter 3 dígitos!';

@Component({
  imports: [FormField],
  selector: 'hcorr-cadastro-de-banco',
  templateUrl: './cadastro-de-banco.html',
})
export class CadastroDeBanco implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDeBancos = inject(ServicoDeBancos);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  readonly aoSalvar = input<() => void>();
  readonly id = input<number>();
  readonly idDaAba = input.required<string>();

  protected readonly dados = signal({ ativo: true, codigo: '', nome: '' });

  protected readonly formulario = form(this.dados, (caminho) => {
    required(caminho.codigo);
    maxLength(caminho.codigo, 3);
    required(caminho.nome);
    maxLength(caminho.nome, 120);
  });

  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly salvando = signal(false);

  protected readonly edicao = computed(() => this.id() !== undefined);

  protected readonly podeSalvar = computed(() =>
    this.servicoDePermissoes.pode('BANCOS', this.edicao() ? 'ALTERACAO' : 'INCLUSAO'),
  );

  protected readonly titulo = computed(() => {
    if (!this.edicao()) {
      return 'Novo banco';
    }
    return this.podeSalvar() ? 'Editar banco' : 'Visualizar banco';
  });

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }

    this.carregando.set(true);
    this.servicoDeBancos.editar(id).subscribe({
      next: (banco) => {
        this.dados.set({ ativo: banco.ativo, codigo: banco.codigo, nome: banco.nome });
        this.carregando.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregando.set(false);
      },
    });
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

    if (!/^\d{3}$/.test(this.dados().codigo.trim())) {
      this.erro.set(CODIGO_INVALIDO);
      return;
    }

    this.salvando.set(true);
    try {
      const id = this.id();
      const requisicao = this.montarRequisicao();

      if (id === undefined) {
        await firstValueFrom(this.servicoDeBancos.criar(requisicao));
      } else {
        await firstValueFrom(this.servicoDeBancos.atualizar(id, requisicao));
      }

      this.aoSalvar()?.();
      this.servicoDeAvisos.sucesso('Banco salvo com sucesso!');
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

  private montarRequisicao(): BancoRequisicao {
    const dados = this.dados();

    return {
      ativo: dados.ativo,
      codigo: dados.codigo.trim(),
      nome: dados.nome.trim(),
    };
  }
}
