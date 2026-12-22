// Monta a pasta www/ (o que vai dentro do app) a partir de jogos/ e versao.json.
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const v = JSON.parse(readFileSync("versao.json", "utf8"));
for (const campo of ["versao", "apkMinimo"]) {
  if (!/^\d{1,3}\.\d{1,2}\.\d{1,2}$/.test(v[campo] ?? "")) {
    throw new Error(`versao.json: "${campo}" precisa ser no formato 1.2.3 (com no máximo 99 nos dois últimos números)`);
  }
}

rmSync("www", { recursive: true, force: true });
cpSync("jogos", "www", { recursive: true });
writeFileSync("www/versao.js", `window.APP_VERSAO=${JSON.stringify(v.versao)};\n`);
console.log(`www/ montada na versão ${v.versao}`);
