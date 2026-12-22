// Gera saida/versao.json, o arquivo que o app consulta para saber se há versão nova.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const v = JSON.parse(readFileSync("versao.json", "utf8"));
const base = `https://github.com/${process.env.GITHUB_REPOSITORY}/releases/download/v${v.versao}`;
writeFileSync("saida/versao.json", JSON.stringify({
  versao: v.versao,
  apkMinimo: v.apkMinimo,
  novidades: v.novidades ?? [],
  pacote: `${base}/jogos.zip`,
  sha256: createHash("sha256").update(readFileSync("saida/jogos.zip")).digest("hex"),
  apk: `${base}/central-de-jogos.apk`
}, null, 2));
writeFileSync("saida/novidades.md", (v.novidades ?? []).map(n => `- ${n}`).join("\n") + "\n");
