import { StatusViagem, Viagem } from '../modelos';
import { getDatabase } from './banco';

export type ViagemDados = Omit<Viagem, 'id'>;

export async function getViagens() {
  const database = await getDatabase();
  const rows = await database.getAllAsync<Viagem>(
    "SELECT * FROM viagens ORDER BY REPLACE(data, '-', ''), horarioPartida",
  );
  return rows.map(
    row =>
      new Viagem(
        row.id,
        row.rotaId,
        row.onibusId,
        row.data,
        row.horarioPartida,
        row.horarioChegadaPrevisto,
        row.status as StatusViagem,
        row.motivo,
      ),
  );
}

export async function saveViagem(data: ViagemDados, id?: number) {
  const database = await getDatabase();
  const values = [
    data.rotaId,
    data.onibusId,
    data.data,
    data.horarioPartida,
    data.horarioChegadaPrevisto,
    data.status,
    data.motivo,
  ];

  if (id) {
    await database.withTransactionAsync(async () => {
      await database.runAsync(
        'UPDATE viagens SET rotaId = ?, onibusId = ?, data = ?, horarioPartida = ?, horarioChegadaPrevisto = ?, status = ?, motivo = ? WHERE id = ?',
        [...values, id],
      );

      if (data.status === 'cancelada') {
        await database.runAsync(
          "UPDATE passagens SET status = 'cancelada' WHERE viagemId = ? AND status = 'ativa'",
          id,
        );
      }
    });
    return;
  }

  await database.runAsync(
    'INSERT INTO viagens (rotaId, onibusId, data, horarioPartida, horarioChegadaPrevisto, status, motivo) VALUES (?, ?, ?, ?, ?, ?, ?)',
    values,
  );
}

export async function deleteViagem(id: number) {
  const database = await getDatabase();

  await database.withTransactionAsync(async () => {
    await database.runAsync('DELETE FROM notificacoes WHERE viagemId = ?', id);
    await database.runAsync('DELETE FROM passagens WHERE viagemId = ?', id);
    await database.runAsync('DELETE FROM viagens WHERE id = ?', id);
  });
}
