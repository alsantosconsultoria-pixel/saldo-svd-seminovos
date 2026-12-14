import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { resumirEstoque, type ResumoEstoque } from "./estoque";

const URL_PADRAO = "https://project--2c2e0498-0e25-4fb4-a127-c52d603d365f.lovable.app/api/public/stock-export";

/** Lê a posição de estoque da base central (Pedido de Venda - Seminovos). */
export const buscarEstoque = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<{ ok: true; data: ResumoEstoque } | { ok: false; erro: string }> => {
    const key = process.env["PEDIDO_VENDA_STOCK_KEY"];
    if (!key) return { ok: false, erro: "Chave de integração com o Pedido de Venda não cadastrada." };
    try {
      const res = await fetch(process.env["PEDIDO_VENDA_STOCK_URL"] || URL_PADRAO, { headers: { "x-stock-key": key, accept: "application/json" }, signal: AbortSignal.timeout(20_000) });
      if (res.status === 401 || res.status === 403) return { ok: false, erro: "O Pedido de Venda recusou a chave de integração." };
      if (res.status === 404) return { ok: false, erro: "Nenhum estoque foi enviado ao Pedido de Venda ainda." };
      if (!res.ok) { console.error(`stock-export [${res.status}]`, (await res.text()).slice(0, 300)); return { ok: false, erro: `Pedido de Venda respondeu com erro (${res.status}).` }; }
      const j = (await res.json()) as { sheet?: unknown; fileName?: string; importedAt?: string };
      if (!Array.isArray(j.sheet)) return { ok: false, erro: "Resposta de estoque inválida." };
      return { ok: true, data: resumirEstoque(j.sheet as unknown[][], String(j.fileName ?? ""), String(j.importedAt ?? "")) };
    } catch (e) {
      console.error("stock-export falhou", e);
      return { ok: false, erro: "Não foi possível conectar ao Pedido de Venda." };
    }
  });
