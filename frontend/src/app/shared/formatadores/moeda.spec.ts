import { formatarData } from './data';
import { mascararMoeda, numeroDaMoeda, textoDaMoeda } from './moeda';

describe('mascararMoeda', () => {
  it('deve encher pelos centavos enquanto digita', () => {
    expect(mascararMoeda('2')).toBe('0,02');
    expect(mascararMoeda('28181')).toBe('281,81');
    expect(mascararMoeda('167789')).toBe('1.677,89');
    expect(mascararMoeda('123456789')).toBe('1.234.567,89');
  });

  it('deve tirar letras, zeros à esquerda e aceitar vazio', () => {
    expect(mascararMoeda('R$ 0001.677,89x')).toBe('1.677,89');
    expect(mascararMoeda('')).toBe('');
    expect(mascararMoeda('0')).toBe('0,00');
  });
});

describe('numeroDaMoeda e textoDaMoeda', () => {
  it('devem ir e voltar sem perder centavos', () => {
    expect(numeroDaMoeda('1.677,89')).toBe(1677.89);
    expect(numeroDaMoeda('')).toBeNull();
    expect(textoDaMoeda(1677.89)).toBe('1.677,89');
    expect(textoDaMoeda(0)).toBe('0,00');
    expect(textoDaMoeda(281.8)).toBe('281,80');
  });
});

describe('formatarData', () => {
  it('deve passar de ISO para dia/mês/ano', () => {
    expect(formatarData('2027-01-31')).toBe('31/01/2027');
    expect(formatarData(null)).toBe('');
  });
});
