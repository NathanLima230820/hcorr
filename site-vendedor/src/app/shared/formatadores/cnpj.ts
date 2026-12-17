import { mascarar } from './mascara';

export function formatarCnpj(cnpj: string | null): string {
  if (!cnpj) {
    return '';
  }

  const digitos = cnpj.replace(/\D/g, '');
  if (digitos.length !== 14) {
    return cnpj;
  }

  return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8, 12)}-${digitos.slice(12)}`;
}

export function mascararCnpj(valor: string): string {
  return mascarar(valor, 14, { 2: '.', 5: '.', 8: '/', 12: '-' });
}
