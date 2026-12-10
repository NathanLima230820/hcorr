import { mascararCnpj } from './cnpj';
import { mascararCpf } from './cpf';

describe('mascararCpf', () => {
  it('deve pontuar aos poucos enquanto digita', () => {
    expect(mascararCpf('529')).toBe('529');
    expect(mascararCpf('5299')).toBe('529.9');
    expect(mascararCpf('5299822')).toBe('529.982.2');
    expect(mascararCpf('5299822472')).toBe('529.982.247-2');
    expect(mascararCpf('52998224725')).toBe('529.982.247-25');
  });

  it('deve tirar letras e cortar o que passar de 11 dígitos', () => {
    expect(mascararCpf('529a.982')).toBe('529.982');
    expect(mascararCpf('529982247259999')).toBe('529.982.247-25');
  });

  it('vazio deve continuar vazio', () => {
    expect(mascararCpf('')).toBe('');
  });
});

describe('mascararCnpj', () => {
  it('deve pontuar aos poucos enquanto digita', () => {
    expect(mascararCnpj('11')).toBe('11');
    expect(mascararCnpj('112')).toBe('11.2');
    expect(mascararCnpj('112223330')).toBe('11.222.333/0');
    expect(mascararCnpj('1122233300018')).toBe('11.222.333/0001-8');
    expect(mascararCnpj('11222333000181')).toBe('11.222.333/0001-81');
  });

  it('deve tirar letras e cortar o que passar de 14 dígitos', () => {
    expect(mascararCnpj('11x222')).toBe('11.222');
    expect(mascararCnpj('112223330001819999')).toBe('11.222.333/0001-81');
  });
});
