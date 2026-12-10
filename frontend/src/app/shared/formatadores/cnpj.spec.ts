import { formatarCnpj } from './cnpj';

describe('formatarCnpj', () => {
  it('deve formatar os 14 dígitos com pontuação', () => {
    expect(formatarCnpj('11222333000181')).toBe('11.222.333/0001-81');
  });

  it('deve reformatar um CNPJ que já vem pontuado', () => {
    expect(formatarCnpj('11.222.333/0001-81')).toBe('11.222.333/0001-81');
  });

  it('nulo ou vazio deve virar texto vazio', () => {
    expect(formatarCnpj(null)).toBe('');
    expect(formatarCnpj('')).toBe('');
  });

  it('tamanho errado deve sair como veio', () => {
    expect(formatarCnpj('12345')).toBe('12345');
  });
});
