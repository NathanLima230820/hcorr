const LIMITE_DE_DIGITOS = 12;

export function mascararMoeda(valor: string): string {
  const digitos = valor
    .replace(/\D/g, '')
    .replace(/^0+(?=\d)/, '')
    .slice(0, LIMITE_DE_DIGITOS);
  if (!digitos) {
    return '';
  }

  const completos = digitos.padStart(3, '0');
  const inteiros = completos.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${inteiros},${completos.slice(-2)}`;
}

export function numeroDaMoeda(texto: string): number | null {
  const digitos = texto.replace(/\D/g, '');
  return digitos ? Number(digitos) / 100 : null;
}

export function textoDaMoeda(valor: number): string {
  return mascararMoeda(String(Math.round(valor * 100)));
}
