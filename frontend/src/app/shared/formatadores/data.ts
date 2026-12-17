export function formatarData(iso: string | null): string {
  if (!iso) {
    return '';
  }
  const encontrado = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return encontrado ? `${encontrado[3]}/${encontrado[2]}/${encontrado[1]}` : iso;
}
