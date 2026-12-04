import { expiracaoDe } from './leitor-de-token';

function tokenCom(carga: Record<string, unknown>): string {
  const base64 = btoa(JSON.stringify(carga))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
  return `cabecalho.${base64}.assinatura`;
}

describe('expiracaoDe', () => {
  it('deve ler o exp em segundos e devolver a data', () => {
    const expiracao = expiracaoDe(tokenCom({ exp: 1796337042, sub: 'admin' }));

    expect(expiracao?.getTime()).toBe(1796337042 * 1000);
  });

  it('deve devolver nulo quando o token não tem três partes', () => {
    expect(expiracaoDe('token.invalido')).toBeNull();
  });

  it('deve devolver nulo quando a carga não é JSON', () => {
    expect(expiracaoDe('cabecalho.$$$.assinatura')).toBeNull();
  });

  it('deve devolver nulo quando não existe exp', () => {
    expect(expiracaoDe(tokenCom({ sub: 'admin' }))).toBeNull();
  });

  it('deve devolver nulo quando exp não é número', () => {
    expect(expiracaoDe(tokenCom({ exp: 'amanhã' }))).toBeNull();
  });
});
