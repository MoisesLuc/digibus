import * as SQLite from 'expo-sqlite/legacy';

const db = SQLite.openDatabase("viagens.db");

export const createTable_viagens = () => {
  db.transaction((tx) => {
    tx.executeSql( 
        `CREATE TABLE IF NOT EXISTS viagens (id INTEGER PRIMARY KEY AUTOINCREMENT,
         INTEGER FOREIGN KEY (rotaId) REFERENCES rotas(id),
         INTEGER FOREIGN KEY (onibusId) REFERENCES onibus(id),
         data TEXT,
         horarioPartida TEXT,
         horarioChegada TEXT,
         status TEXT,
         motivo TEXT,
         preco REAL)`,
        [],(txnObj,res) => {
            console.log(res);
        });
  });
};


export const getViagens = (callback) => {
    db.transaction(txn => {
        txn.executeSql(
            `SELECT * FROM viagens`,[],(txnObj,res) => {
                let len = res.rows.length;
                if(len > 0){
                    let viagens = [];
                    for(let i = 0; i < len; i++){
                        let viagem = res.rows.item(i);
                        viagens.push(viagem);
                    }
                    callback(viagens);
                }else{
                    callback([]);
                }
            },
            error => {
                console.log("Não foi possível obter as viagens: ", error);
            }
        );
    });
};