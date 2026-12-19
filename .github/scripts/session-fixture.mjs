import {DatabaseSync} from "node:sqlite";
export function fixture(){
  const raw=new DatabaseSync(":memory:");
  const db={
    raw,
    prepare(sql){
      const stmt={values:[],bind(...a){stmt.values=a;return stmt;},
        run(){return {success:true,results:raw.prepare(sql).all(...stmt.values)}},
        first(){return raw.prepare(sql).get(...stmt.values)}};
      return stmt;
    },
    batch(stmts){
      raw.exec("BEGIN");
      try {const res=stmts.map(s=>s.run());raw.exec("COMMIT");return res}
      catch(e){raw.exec("ROLLBACK");throw e}
    }
  };
  return db;
}
