import { Rota } from '../modelos';
import { getDatabase } from './banco';

export type RotaDados = {
  cidadeOrigem: string;
  cidadeDestino: string;
  paradas: string[];
};

type RotaLinha = Omit<Rota, 'paradas'> & { paradas: string };

export async function getRotas() {
  const database = await getDatabase();
  const rows = await database.getAllAsync<RotaLinha>(
    'SELECT * FROM rotas ORDER BY cidadeOrigem',
  );

  return rows.map(
    row =>
      new Rota(
        row.id,
        row.cidadeOrigem,
        row.cidadeDestino,
        JSON.parse(row.paradas) as string[],
      ),
  );
}

export async function saveRota(data: RotaDados, id?: number) {
  const database = await getDatabase();
  const values = [
    data.cidadeOrigem,
    data.cidadeDestino,
    JSON.stringify(data.paradas),
  ];

  if (id) {
    await database.runAsync(
      'UPDATE rotas SET cidadeOrigem = ?, cidadeDestino = ?, paradas = ? WHERE id = ?',
      [...values, id],
    );
    return;
  }

  await database.runAsync(
    'INSERT INTO rotas (cidadeOrigem, cidadeDestino, paradas) VALUES (?, ?, ?)',
    values,
  );
}

export async function deleteRota(id: number) {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM rotas WHERE id = ?', id);
}
