import { apiAtende, compararSemver, lerSemver } from './semver';

describe('semver', () => {
  it('deve ler major, minor e patch e ignorar sufixo', () => {
    expect(lerSemver('1.12.3')).toEqual({ major: 1, minor: 12, patch: 3 });
    expect(lerSemver('2.0.0-SNAPSHOT')).toEqual({ major: 2, minor: 0, patch: 0 });
  });

  it('texto fora do padrão deve virar nulo', () => {
    expect(lerSemver('indefinida')).toBeNull();
    expect(lerSemver('1.2')).toBeNull();
    expect(lerSemver(null)).toBeNull();
  });

  it('deve comparar número a número, não como texto', () => {
    expect(compararSemver(lerSemver('1.10.0')!, lerSemver('1.9.9')!)).toBeGreaterThan(0);
    expect(compararSemver(lerSemver('1.2.3')!, lerSemver('1.2.3')!)).toBe(0);
    expect(compararSemver(lerSemver('1.2.3')!, lerSemver('1.2.4')!)).toBeLessThan(0);
  });

  it('a API atende quando tem o mesmo major e é igual ou mais nova', () => {
    expect(apiAtende('1.2.0', '1.2.0')).toBe(true);
    expect(apiAtende('1.4.3', '1.2.0')).toBe(true);
    expect(apiAtende('1.1.9', '1.2.0')).toBe(false);
    expect(apiAtende('2.0.0', '1.2.0')).toBe(false);
    expect(apiAtende('0.9.0', '1.0.0')).toBe(false);
  });

  it('versão que não dá para ler não deve decidir nada', () => {
    expect(apiAtende('indefinida', '1.0.0')).toBeNull();
  });
});
