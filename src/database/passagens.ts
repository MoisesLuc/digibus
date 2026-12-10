import { Passagem } from '../modelos';
import { getDatabase } from './banco';

type PassagemLinha = Omit<Passagem, 'clienteId' | 'atendenteId'> & {
  clienteId: number | null;
  atendenteId: number | null;
};

export async function getPassagens() {
  const database = await getDatabase();
  const rows = await database.getAllAsync<PassagemLinha>(
    'SELECT * FROM passagens ORDER BY id DESC',
  );

  return rows.map(
    row =>
      new Passagem(
        row.id,
        row.viagemId,
        row.nomePassageiro,
        row.telefonePassageiro,
        row.poltrona,
        row.status,
        row.dataCompra,
        row.clienteId ?? undefined,
        row.atendenteId ?? undefined,
      ),
  );
}

export async function createPassagem(data: Omit<Passagem, 'id'>) {
  const database = await getDatabase();
  await database.runAsync(
    'INSERT INTO passagens (viagemId, nomePassageiro, telefonePassageiro, poltrona, status, dataCompra, clienteId, atendenteId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      data.viagemId,
      data.nomePassageiro,
      data.telefonePassageiro,
      data.poltrona,
      data.status,
      data.dataCompra,
      data.clienteId ?? null,
      data.atendenteId ?? null,
    ],
  );
}

export async function cancelPassagem(id: number) {
  const database = await getDatabase();
  await database.runAsync(
    "UPDATE passagens SET status = 'cancelada' WHERE id = ?",
    id,
  );
}
