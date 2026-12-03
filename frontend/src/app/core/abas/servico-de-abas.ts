import { computed, Service, signal } from '@angular/core';

import { Aba, DefinicaoDeAba } from './aba';

@Service()
export class ServicoDeAbas {
  private readonly abasAbertas = signal<Aba[]>([]);
  private readonly idDaAbaAtiva = signal<string | null>(null);

  readonly abas = this.abasAbertas.asReadonly();
  readonly idAtivo = this.idDaAbaAtiva.asReadonly();
  readonly abaAtiva = computed(
    () => this.abasAbertas().find((aba) => aba.id === this.idDaAbaAtiva()) ?? null,
  );

  async abrir(definicao: DefinicaoDeAba): Promise<void> {
    if (this.estaAberta(definicao.id)) {
      this.idDaAbaAtiva.set(definicao.id);
      return;
    }

    const componente = await definicao.carregar();

    if (this.estaAberta(definicao.id)) {
      this.idDaAbaAtiva.set(definicao.id);
      return;
    }

    this.abasAbertas.update((abas) => [
      ...abas,
      { componente, id: definicao.id, titulo: definicao.titulo },
    ]);
    this.idDaAbaAtiva.set(definicao.id);
  }

  ativar(id: string): void {
    if (this.estaAberta(id)) {
      this.idDaAbaAtiva.set(id);
    }
  }

  fechar(id: string): void {
    const abas = this.abasAbertas();
    const indice = abas.findIndex((aba) => aba.id === id);
    if (indice < 0) {
      return;
    }

    const restantes = abas.filter((aba) => aba.id !== id);
    this.abasAbertas.set(restantes);

    if (this.idDaAbaAtiva() === id) {
      const vizinha = restantes[indice] ?? restantes[indice - 1] ?? null;
      this.idDaAbaAtiva.set(vizinha?.id ?? null);
    }
  }

  private estaAberta(id: string): boolean {
    return this.abasAbertas().some((aba) => aba.id === id);
  }
}
