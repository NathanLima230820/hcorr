import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAbas } from '../../../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { mascararCnpj } from '../../../../shared/formatadores/cnpj';
import { somenteDigitos } from '../../../../shared/formatadores/cpf';
import { OperadoraRequisicao } from '../../models/operadora';
import { ServicoDeOperadoras } from '../../services/servico-de-operadoras';

const CNPJ_INVALIDO = 'O CNPJ deve ter 14 dígitos!';
const CODIGO_ANS_INVALIDO = 'O código na ANS deve ter de 1 a 10 dígitos!';

@Component({
  imports: [FormField],
  selector: 'hcorr-cadastro-de-operadora',
  templateUrl: './cadastro-de-operadora.html',
})
export class CadastroDeOperadora implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDeOperadoras = inject(ServicoDeOperadoras);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  readonly aoSalvar = input<() => void>();
  readonly id = input<number>();
  readonly idDaAba = input.required<string>();

  protected readonly dados = signal({ ativo: true, cnpj: '', codigoAns: '', nome: '' });

  protected readonly formulario = form(this.dados, (caminho) => {
    required(caminho.cnpj);
    maxLength(caminho.cnpj, 18);
    required(caminho.codigoAns);
    maxLength(caminho.codigoAns, 10);
    required(caminho.nome);
    maxLength(caminho.nome, 120);
  });

  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly salvando = signal(false);

  protected readonly edicao = computed(() => this.id() !== undefined);

  protected readonly podeSalvar = computed(() =>
    this.servicoDePermissoes.pode('OPERADORAS', this.edicao() ? 'ALTERACAO' : 'INCLUSAO'),
  );

  protected readonly titulo = computed(() => {
    if (!this.edicao()) {
      return 'Nova operadora';
    }
    return this.podeSalvar() ? 'Editar operadora' : 'Visualizar operadora';
  });

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }

    this.carregando.set(true);
    this.servicoDeOperadoras.editar(id).subscribe({
      next: (operadora) => {
        this.dados.set({
          ativo: operadora.ativo,
          cnpj: mascararCnpj(operadora.cnpj),
          codigoAns: operadora.codigoAns,
          nome: operadora.nome,
        });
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

    const problema = this.criticar();
    if (problema) {
      this.erro.set(problema);
      return;
    }

    this.salvando.set(true);
    try {
      const id = this.id();
      const requisicao = this.montarRequisicao();

      if (id === undefined) {
        await firstValueFrom(this.servicoDeOperadoras.criar(requisicao));
      } else {
        await firstValueFrom(this.servicoDeOperadoras.atualizar(id, requisicao));
      }

      this.aoSalvar()?.();
      this.servicoDeAvisos.sucesso('Operadora salva com sucesso!');
      this.servicoDeAbas.fechar(this.idDaAba());
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível salvar!');
    } finally {
      this.salvando.set(false);
    }
  }

  protected aoDigitarCnpj(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const cnpj = mascararCnpj(campo.value);
    campo.value = cnpj;
    this.dados.update((atuais) => ({ ...atuais, cnpj }));
  }

  protected cancelar(): void {
    this.servicoDeAbas.fechar(this.idDaAba());
  }

  private criticar(): string | null {
    const dados = this.dados();

    if (somenteDigitos(dados.cnpj).length !== 14) {
      return CNPJ_INVALIDO;
    }

    if (!/^\d{1,10}$/.test(dados.codigoAns.trim())) {
      return CODIGO_ANS_INVALIDO;
    }

    return null;
  }

  private montarRequisicao(): OperadoraRequisicao {
    const dados = this.dados();

    return {
      ativo: dados.ativo,
      cnpj: somenteDigitos(dados.cnpj),
      codigoAns: dados.codigoAns.trim(),
      nome: dados.nome.trim(),
    };
  }
}
