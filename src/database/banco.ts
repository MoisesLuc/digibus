import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

let databasePromise: Promise<SQLiteDatabase> | undefined;

export async function initializeDatabase() {
  const database = await getDatabase();

  await database.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS funcionarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL,
      telefone TEXT NOT NULL,
      perfil TEXT NOT NULL,
      ativo INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS onibus (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      placa TEXT NOT NULL,
      modelo TEXT NOT NULL,
      capacidade INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rotas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cidadeOrigem TEXT NOT NULL,
      cidadeDestino TEXT NOT NULL,
      paradas TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS viagens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rotaId INTEGER NOT NULL REFERENCES rotas(id),
      onibusId INTEGER NOT NULL REFERENCES onibus(id),
      data TEXT NOT NULL,
      horarioPartida TEXT NOT NULL,
      horarioChegadaPrevisto TEXT NOT NULL,
      status TEXT NOT NULL,
      motivo TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS passagens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      viagemId INTEGER NOT NULL REFERENCES viagens(id),
      nomePassageiro TEXT NOT NULL,
      telefonePassageiro TEXT NOT NULL,
      poltrona INTEGER NOT NULL,
      status TEXT NOT NULL,
      dataCompra TEXT NOT NULL,
      clienteId INTEGER,
      atendenteId INTEGER
    );

    CREATE TABLE IF NOT EXISTS notificacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      clienteId INTEGER NOT NULL,
      viagemId INTEGER NOT NULL REFERENCES viagens(id),
      mensagem TEXT NOT NULL,
      dataEnvio TEXT NOT NULL,
      lida INTEGER NOT NULL
    );
  `);

  await database.runAsync(`
    DELETE FROM notificacoes
    WHERE id NOT IN (
      SELECT MIN(id)
      FROM notificacoes
      GROUP BY clienteId, viagemId, mensagem, dataEnvio
    );
  `);
  await database.execAsync(`
    CREATE UNIQUE INDEX IF NOT EXISTS notificacoes_unicas
    ON notificacoes (clienteId, viagemId, mensagem, dataEnvio);
  `);
}

export async function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync('digibus.db');
  }

  return databasePromise;
}
