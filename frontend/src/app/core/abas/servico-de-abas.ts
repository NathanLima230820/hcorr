import { computed, Service, signal } from '@angular/core';

import { Aba, AberturaDeAba, DefinicaoDeAba } from './aba';

@Service()
export class ServicoDeAbas {
  private readonly abasAbertas = signal<Aba[]>([]);
  private readonly idDaAbaAtiva = signal<string | null>(null);

  readonly abas = this.abasAbertas.asReadonly();
  readonly idAtivo = this.idDaAbaAtiva.asReadonly();
  readonly abaAtiva = computed(
    () => this.abasAbertas().find((aba) => aba.id === this.idDaAbaAtiva()) ?? null,
  );

  async abrir(definicao: DefinicaoDeAba, abertura?: AberturaDeAba): Promise<void> {
    const id = abertura?.id ?? definicao.id;

    if (this.estaAberta(id)) {
      this.idDaAbaAtiva.set(id);
      return;
    }

    const componente = await definicao.carregar();

    if (this.estaAberta(id)) {
      this.idDaAbaAtiva.set(id);
      return;
    }

    const aba: Aba = {
      componente,
      dados: abertura?.dados,
      fixa: definicao.fixa === true && id === definicao.id,
      id,
      titulo: abertura?.titulo ?? definicao.titulo,
    };

    this.abasAbertas.update((abas) => {
      if (!aba.fixa) {
        return [...abas, aba];
      }
      const fixas = abas.filter((existente) => existente.fixa);
      const demais = abas.filter((existente) => !existente.fixa);
      return [...fixas, aba, ...demais];
    });
    this.idDaAbaAtiva.set(id);
  }

  ativar(id: string): void {
    if (this.estaAberta(id)) {
      this.idDaAbaAtiva.set(id);
    }
  }

  fechar(id: string): void {
    const abas = this.abasAbertas();
    const indice = abas.findIndex((aba) => aba.id === id);
    if (indice < 0 || abas[indice].fixa) {
      return;
    }

    const restantes = abas.filter((aba) => aba.id !== id);
    this.abasAbertas.set(restantes);

    if (this.idDaAbaAtiva() === id) {
      const vizinha = restantes[indice] ?? restantes[indice - 1] ?? null;
      this.idDaAbaAtiva.set(vizinha?.id ?? null);
    }
  }

  fecharTodas(): void {
    this.abasAbertas.set([]);
    this.idDaAbaAtiva.set(null);
  }

  private estaAberta(id: string): boolean {
    return this.abasAbertas().some((aba) => aba.id === id);
  }
}
