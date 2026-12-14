/** Total de estoque a partir da planilha central mantida no Pedido de Venda (mesma regra do app Estoque Seminovos). */
export type ResumoEstoque = { total: number; veiculos: number; arquivo: string; importadoEm: string };

const ID_COLUMNS = ["Código", "PLACA", "Placa"];
const VALUE_COLUMNS = ["Custo Total", "Total", "Valor de compra"];
const ATIVOS = new Set(["estoque", "venda"]);

export function lerNumero(v: unknown): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  const t = String(v ?? "").trim().replace(/[R$\s]/g, "");
  const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(n) ? n : 0;
}

export function resumirEstoque(sheet: unknown[][], arquivo = "", importadoEm = ""): ResumoEstoque {
  const h = sheet.findIndex((r) => Array.isArray(r) && r.some((c) => ID_COLUMNS.includes(String(c).trim())));
  if (h < 0) return { total: 0, veiculos: 0, arquivo, importadoEm };
  const cab = (sheet[h] ?? []).map((c) => String(c ?? "").trim());
  const idIdx = ID_COLUMNS.map((n) => cab.indexOf(n)).find((i) => i >= 0) ?? -1;
  const valIdx = VALUE_COLUMNS.map((n) => cab.indexOf(n)).find((i) => i >= 0) ?? -1;
  const sitIdx = cab.indexOf("Situação");
  const filtrarSit = sitIdx >= 0 && cab.includes("Dias de Estoque");
  let total = 0, veiculos = 0;
  for (const r of sheet.slice(h + 1)) {
    if (!Array.isArray(r) || !String(r[idIdx] ?? "").trim()) continue;
    if (filtrarSit && !ATIVOS.has(String(r[sitIdx] ?? "").trim().toLowerCase())) continue;
    veiculos++;
    if (valIdx >= 0) total += Math.abs(lerNumero(r[valIdx]));
  }
  return { total: Math.round(total * 100) / 100, veiculos, arquivo, importadoEm };
}
