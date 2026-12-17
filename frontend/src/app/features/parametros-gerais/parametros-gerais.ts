import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { ServicoDeParametrosGerais } from './services/servico-de-parametros-gerais';

const CONFIRMACAO_DIFERENTE = 'A confirmação não confere com a senha padrão!';
const SENHA_OBRIGATORIA = 'Informe a nova senha padrão!';
const TAMANHO_DA_SENHA = 'A senha padrão deve ter de 6 a 60 caracteres!';

@Component({
  imports: [FormField],
  selector: 'hcorr-parametros-gerais',
  templateUrl: './parametros-gerais.html',
})
export class ParametrosGerais implements OnInit {
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDeParametrosGerais = inject(ServicoDeParametrosGerais);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  protected readonly dados = signal({ confirmacao: '', senhaPadraoVendedor: '' });
  protected readonly formulario = form(this.dados, (caminho) => {
    maxLength(caminho.confirmacao, 60);
    maxLength(caminho.senhaPadraoVendedor, 60);
  });

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly salvando = signal(false);
  protected readonly senhaDefinida = signal(false);

  protected readonly podeSalvar = computed(() =>
    this.servicoDePermissoes.pode('PARAMETROS_GERAIS', 'ALTERACAO'),
  );

  ngOnInit(): void {
    this.servicoDeParametrosGerais.editar().subscribe({
      next: (parametro) => {
        this.senhaDefinida.set(parametro.senhaPadraoVendedorDefinida);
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

    this.erro.set(null);
    const problema = this.criticar();
    if (problema) {
      this.erro.set(problema);
      return;
    }

    this.salvando.set(true);
    try {
      const parametro = await firstValueFrom(
        this.servicoDeParametrosGerais.atualizar({
          senhaPadraoVendedor: this.dados().senhaPadraoVendedor,
        }),
      );
      this.senhaDefinida.set(parametro.senhaPadraoVendedorDefinida);
      this.dados.set({ confirmacao: '', senhaPadraoVendedor: '' });
      this.servicoDeAvisos.sucesso('Parâmetros gerais salvos com sucesso!');
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível salvar!');
    } finally {
      this.salvando.set(false);
    }
  }

  private criticar(): string | null {
    const { confirmacao, senhaPadraoVendedor } = this.dados();

    if (!senhaPadraoVendedor) {
      return SENHA_OBRIGATORIA;
    }

    if (senhaPadraoVendedor.length < 6 || senhaPadraoVendedor.length > 60) {
      return TAMANHO_DA_SENHA;
    }

    if (confirmacao !== senhaPadraoVendedor) {
      return CONFIRMACAO_DIFERENTE;
    }

    return null;
  }
}
