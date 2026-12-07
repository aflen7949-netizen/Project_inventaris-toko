// lib/db.js
import "server-only";
import mysql from "mysql2/promise";

function buatPool() {
  return mysql.createPool({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    waitForConnections: true,
    decimalNumbers: true,
    dateStrings: true,
  });
}

const tempat = globalThis;

/** Pool bersama. Pakai pool.execute(sql, [nilai]) untuk query berparameter. */
export const pool = tempat.poolInventaris ?? buatPool();

if (process.env.NODE_ENV !== "production") {
  tempat.poolInventaris = pool;
}