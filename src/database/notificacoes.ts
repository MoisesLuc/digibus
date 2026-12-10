import { Notificacao } from '../modelos';
import { getDatabase } from './banco';

type NotificacaoLinha = Omit<Notificacao, 'lida'> & { lida: number };

export async function getNotificacoes() {
  const database = await getDatabase();
  const rows = await database.getAllAsync<NotificacaoLinha>(
    'SELECT * FROM notificacoes ORDER BY id',
  );
  return rows.map(
    row =>
      new Notificacao(
        row.id,
        row.clienteId,
        row.viagemId,
        row.mensagem,
        row.dataEnvio,
        Boolean(row.lida),
      ),
  );
}

export async function createNotificacao(data: Omit<Notificacao, 'id'>) {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO notificacoes (clienteId, viagemId, mensagem, dataEnvio, lida)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (clienteId, viagemId, mensagem, dataEnvio) DO NOTHING`,
    [
      data.clienteId,
      data.viagemId,
      data.mensagem,
      data.dataEnvio,
      Number(data.lida),
    ],
  );
}

export async function markNotificacaoLida(id: number) {
  const database = await getDatabase();
  await database.runAsync(
    'UPDATE notificacoes SET lida = 1 WHERE id = ?',
    id,
  );
}
