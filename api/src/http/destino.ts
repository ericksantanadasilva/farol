const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

export function validarDestino(endereco: string): string | null {
  let url: URL;
  try {
    url = new URL(endereco);
  } catch {
    return 'Endereço inválido';
  }

  if (url.protocol !== 'https:') {
    return 'Use um endereço HTTPS';
  }
  if (url.username || url.password) {
    return 'O endereço não pode ter usuário ou senha';
  }

  const host = url.hostname.toLowerCase();
  if (IPV4.test(host) || host.includes(':') || host.startsWith('[')) {
    return 'Use um nome de domínio, não um endereço IP';
  }
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local')
  ) {
    return 'Endereços locais não são permitidos';
  }
  if (!host.includes('.')) {
    return 'Use um domínio completo, como site.com.br';
  }

  return null;
}
