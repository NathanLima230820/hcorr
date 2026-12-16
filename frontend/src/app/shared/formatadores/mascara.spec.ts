import { mascararCep } from './cep';
import { mascararCnpj } from './cnpj';
import { mascararCpf } from './cpf';
import { mascararTelefone } from './telefone';

describe('mascararCep', () => {
  it('deve pôr o hífen depois do quinto dígito e cortar em 8', () => {
    expect(mascararCep('01310')).toBe('01310');
    expect(mascararCep('013101')).toBe('01310-1');
    expect(mascararCep('01310100999')).toBe('01310-100');
  });
});

describe('mascararTelefone', () => {
  it('fixo com 10 dígitos deve sair com o hífen depois do quarto', () => {
    expect(mascararTelefone('11')).toBe('(11');
    expect(mascararTelefone('113')).toBe('(11) 3');
    expect(mascararTelefone('1133334444')).toBe('(11) 3333-4444');
  });

  it('celular com 11 dígitos deve sair com o hífen depois do quinto', () => {
    expect(mascararTelefone('11999998888')).toBe('(11) 99999-8888');
    expect(mascararTelefone('(11) 3333-44445')).toBe('(11) 33334-4445');
  });

  it('deve cortar o que passar de 11 dígitos', () => {
    expect(mascararTelefone('119999988887777')).toBe('(11) 99999-8888');
  });
});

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
