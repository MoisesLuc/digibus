import * as SQLite from 'expo-sqlite/legacy';

const db = SQLite.openDatabase("rotas.db");

export const createTable_rotas = () => {
  db.transaction((tx) => {
    tx.executeSql( 
        `CREATE TABLE IF NOT EXISTS rotas (id INTEGER PRIMARY KEY AUTOINCREMENT,
         cidadeOrigem TEXT,
         cidadeDestino TEXT,
         paradas TEXT[])`,
        [],(txnObj,res) => {
            console.log(res);
        });
  });
};


export const getRotas = (callback) => {
    db.transaction(txn => {
        txn.executeSql(
            `SELECT * FROM rotas`,[],(txnObj,res) => {
                let len = res.rows.length;
                if(len > 0){
                    let rotas = [];
                    for(let i = 0; i < len; i++){
                        let rota = res.rows.item(i);
                        rotas.push(rota);
                    }
                    callback(rotas);
                }else{
                    callback([]);
                }
            },
            error => {
                console.log("Não foi possível obter as rotas: ", error);
            }
        );
    });
};
         