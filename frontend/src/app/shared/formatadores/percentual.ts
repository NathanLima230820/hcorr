import { mascararMoeda, numeroDaMoeda, textoDaMoeda } from './moeda';

const LIMITE_DE_DIGITOS = 6;

export function mascararPercentual(valor: string): string {
  return mascararMoeda(
    valor
      .replace(/\D/g, '')
      .replace(/^0+(?=\d)/, '')
      .slice(0, LIMITE_DE_DIGITOS),
  );
}

export function numeroDoPercentual(texto: string): number | null {
  return numeroDaMoeda(texto);
}

export function textoDoPercentual(valor: number): string {
  return textoDaMoeda(valor);
}
