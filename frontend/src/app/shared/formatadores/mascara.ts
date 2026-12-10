export function mascarar(
  valor: string,
  tamanho: number,
  separadores: Readonly<Record<number, string>>,
): string {
  const digitos = valor.replace(/\D/g, '').slice(0, tamanho);

  let resultado = '';
  for (const [indice, digito] of [...digitos].entries()) {
    resultado += (separadores[indice] ?? '') + digito;
  }
  return resultado;
}
