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

export function dataCurta(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function duracao(inicio: string, fim: string): string {
  const minutos = Math.max(
    1,
    Math.round((new Date(fim).getTime() - new Date(inicio).getTime()) / 60_000),
  );
  if (minutos < 60) {
    return `${minutos} min`;
  }
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto > 0 ? `${horas} h ${resto} min` : `${horas} h`;
}
