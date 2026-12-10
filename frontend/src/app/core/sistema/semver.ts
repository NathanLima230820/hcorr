export interface Semver {
  readonly major: number;
  readonly minor: number;
  readonly patch: number;
}

export function lerSemver(texto: string | null | undefined): Semver | null {
  const encontrado = /^(\d+)\.(\d+)\.(\d+)/.exec(texto?.trim() ?? '');
  if (!encontrado) {
    return null;
  }
  return {
    major: Number(encontrado[1]),
    minor: Number(encontrado[2]),
    patch: Number(encontrado[3]),
  };
}

export function compararSemver(a: Semver, b: Semver): number {
  return a.major - b.major || a.minor - b.minor || a.patch - b.patch;
}

export function apiAtende(versaoDaApi: string, apiMinima: string): boolean | null {
  const api = lerSemver(versaoDaApi);
  const minima = lerSemver(apiMinima);
  if (!api || !minima) {
    return null;
  }
  return api.major === minima.major && compararSemver(api, minima) >= 0;
}
