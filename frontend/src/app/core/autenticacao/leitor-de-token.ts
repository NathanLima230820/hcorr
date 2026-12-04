export function expiracaoDe(token: string): Date | null {
  const partes = token.split('.');
  if (partes.length !== 3) {
    return null;
  }

  const conteudo = decodificar(partes[1]);
  if (!conteudo) {
    return null;
  }

  const expiracao = (conteudo as { exp?: unknown }).exp;
  if (typeof expiracao !== 'number' || !Number.isFinite(expiracao)) {
    return null;
  }

  return new Date(expiracao * 1000);
}

function decodificar(carga: string): unknown {
  const base64 = carga.replace(/-/g, '+').replace(/_/g, '/');
  const completo = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

  try {
    return JSON.parse(atob(completo));
  } catch {
    return null;
  }
}
