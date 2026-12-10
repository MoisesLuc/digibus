import { Onibus } from '../modelos';
import { getDatabase } from './banco';

export type OnibusDados = {
  placa: string;
  modelo: string;
  capacidade: number;
};

export async function getOnibus() {
  const database = await getDatabase();
  const rows = await database.getAllAsync<Onibus>(
    'SELECT * FROM onibus ORDER BY modelo',
  );
  return rows.map(row => new Onibus(row.id, row.placa, row.modelo, row.capacidade));
}

export async function saveOnibus(data: OnibusDados, id?: number) {
  const database = await getDatabase();
  const values = [data.placa, data.modelo, data.capacidade];

  if (id) {
    await database.runAsync(
      'UPDATE onibus SET placa = ?, modelo = ?, capacidade = ? WHERE id = ?',
      [...values, id],
    );
    return;
  }

  await database.runAsync(
    'INSERT INTO onibus (placa, modelo, capacidade) VALUES (?, ?, ?)',
    values,
  );
}

export async function deleteOnibus(id: number) {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM onibus WHERE id = ?', id);
}
