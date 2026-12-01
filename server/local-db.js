import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const pgBin = process.env.PG_BIN ?? "C:/Program Files/PostgreSQL/16/bin";
const executable = resolve(pgBin, process.platform === "win32" ? "pg_ctl.exe" : "pg_ctl");
const directory = resolve(".pgdata");
if (!existsSync(directory)) {
  throw new Error("Este comando usa el clúster local .pgdata. Consulta docs/instalacion.md para configurar otra computadora.");
}
const status = spawnSync(executable, ["-D", directory, "status"], { stdio: "ignore" });
const stopping = process.argv[2] === "stop";
if ((status.status === 0) === !stopping) {
  console.log(stopping ? "PostgreSQL ya está detenido." : "PostgreSQL ya está iniciado.");
} else {
  const args = stopping
    ? ["-D", directory, "stop", "-m", "fast"]
    : ["-D", directory, "-l", resolve("work/postgres.log"), "-o", "-p 5433 -h 127.0.0.1", "start"];
  const result = spawnSync(executable, args, { stdio: "inherit" });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
