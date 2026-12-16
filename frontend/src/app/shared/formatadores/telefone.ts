import { mascarar } from './mascara';

const FIXO: Readonly<Record<number, string>> = { 0: '(', 2: ') ', 6: '-' };
const CELULAR: Readonly<Record<number, string>> = { 0: '(', 2: ') ', 7: '-' };

export function mascararTelefone(valor: string): string {
  const digitos = valor.replace(/\D/g, '');
  return mascarar(digitos, 11, digitos.length > 10 ? CELULAR : FIXO);
}
