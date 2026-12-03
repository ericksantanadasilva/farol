export function tempoRelativo(
  iso: string | number | null,
  agora = Date.now(),
): string {
  if (iso === null) {
    return 'nunca';
  }
  const segundos = Math.max(
    0,
    Math.floor((agora - new Date(iso).getTime()) / 1000),
  );
  if (segundos < 60) {
    return `há ${segundos} s`;
  }
  const minutos = Math.floor(segundos / 60);
  if (minutos < 60) {
    return `há ${minutos} min`;
  }
  const horas = Math.floor(minutos / 60);
  if (horas < 24) {
    return `há ${horas} h`;
  }
  return `há ${Math.floor(horas / 24)} d`;
}
