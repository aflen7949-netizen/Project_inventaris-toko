// scripts/db-reset.mjs
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import mysql from "mysql2/promise";
import nextEnv from "@next/env";

export async function resetDatabase(namaDb = process.env.DB_NAME) {
  if (!/^[A-Za-z0-9_]+$/.test(namaDb ?? "")) {
    throw new Error(`DB_NAME tidak sah: "${namaDb}"`);
  }
  const folder = path.join(process.cwd(), "database");
  const sql = [
    await readFile(path.join(folder, "inventaris.sql"), "utf8"),
    await readFile(path.join(folder, "objek.sql"), "utf8"),
  ]
    .join("\n")
    .replaceAll("inventaris_toko", namaDb);

  const koneksi = await mysql.createConnection({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });

  try {
    await koneksi.query(sql);
  } finally {
    await koneksi.end();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes("--test")) process.env.NODE_ENV = "test";
  nextEnv.loadEnvConfig(process.cwd());
  await resetDatabase();
  console.log(
    `Database ${process.env.DB_NAME} dibuat ulang: 5 kategori, 12 barang, 8 pelanggan, 10 transaksi.`
  );
}