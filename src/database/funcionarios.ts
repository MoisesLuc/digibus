import { Administrador, Atendente } from '../modelos';
import { getDatabase } from './banco';

export type FuncionarioDados = {
  nome: string;
  email: string;
  telefone: string;
  perfil: 'administrador' | 'atendente';
  ativo: boolean;
};

type FuncionarioLinha = Omit<FuncionarioDados, 'ativo'> & {
  id: number;
  ativo: number;
};

export async function getFuncionarios() {
  const database = await getDatabase();
  const rows = await database.getAllAsync<FuncionarioLinha>(
    'SELECT * FROM funcionarios ORDER BY nome',
  );

  return rows.map(row =>
    row.perfil === 'administrador'
      ? new Administrador(row.id, row.nome, row.email, row.telefone, Boolean(row.ativo))
      : new Atendente(row.id, row.nome, row.email, row.telefone, Boolean(row.ativo)),
  );
}

export async function saveFuncionario(data: FuncionarioDados, id?: number) {
  const database = await getDatabase();
  const values = [data.nome, data.email, data.telefone, data.perfil, Number(data.ativo)];

  if (id) {
    await database.runAsync(
      'UPDATE funcionarios SET nome = ?, email = ?, telefone = ?, perfil = ?, ativo = ? WHERE id = ?',
      [...values, id],
    );
    return;
  }

  await database.runAsync(
    'INSERT INTO funcionarios (nome, email, telefone, perfil, ativo) VALUES (?, ?, ?, ?, ?)',
    values,
  );
}

export async function setFuncionarioAtivo(id: number, ativo: boolean) {
  const database = await getDatabase();
  await database.runAsync(
    'UPDATE funcionarios SET ativo = ? WHERE id = ?',
    Number(ativo),
    id,
  );
}
