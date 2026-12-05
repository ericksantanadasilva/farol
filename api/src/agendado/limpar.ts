import { horaDeLimpar, inicioDaRetencao } from '../regras/retencao';
import { janelaDe } from '../seguranca/limite';

export async function limparHistorico(
  db: D1Database,
  agora: Date,
): Promise<void> {
  if (!horaDeLimpar(agora)) {
    return;
  }

  const resultado = await db
    .prepare(
      'DELETE FROM incidentes WHERE resolvido_em IS NOT NULL AND resolvido_em < ?',
    )
    .bind(inicioDaRetencao(agora))
    .run();

  if (resultado.meta.changes > 0) {
    console.log(
      `Limpeza: ${resultado.meta.changes} incidentes antigos apagados`,
    );

    const umaHoraAtras = new Date(agora.getTime() - 60 * 60 * 1000);
    await db
      .prepare('DELETE FROM tentativas_login WHERE janela < ?')
      .bind(janelaDe(umaHoraAtras))
      .run();
  }
}
