import { mascarar } from './mascara';

export function mascararCep(valor: string): string {
  return mascarar(valor, 8, { 5: '-' });
}
