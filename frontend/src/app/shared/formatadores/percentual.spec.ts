import { mascararPercentual, numeroDoPercentual, textoDoPercentual } from './percentual';

describe('percentual', () => {
  it('deve mascarar com duas casas enquanto digita', () => {
    expect(mascararPercentual('2')).toBe('0,02');
    expect(mascararPercentual('20000')).toBe('200,00');
    expect(mascararPercentual('100000')).toBe('1.000,00');
  });

  it('deve parar em seis dígitos', () => {
    expect(mascararPercentual('1000001')).toBe('1.000,00');
  });

  it('deve converter para número e voltar para texto', () => {
    expect(numeroDoPercentual('200,50')).toBe(200.5);
    expect(numeroDoPercentual('')).toBeNull();
    expect(textoDoPercentual(2)).toBe('2,00');
  });
});
