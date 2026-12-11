import { describe, expect, it, vi } from "vitest";
import { parseLinhas } from "./parser";
import { ultimoSaldoExtrato } from "../tratativas";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { mesclar } from "./store";

describe("Reimportação do fechamento Omni", () => {
  it("corrige o dia existente sem duplicar lançamentos e preserva outros dias", () => {
    const novo = parseLinhas([
      [{ x: 0, text: "Omni Agência: 1 Conta: 606000-9" }],
      [{ x: 0, text: "Período de Pesquisa: 10/12/2026 à 10/12/2026" }],
      [{ x: 0, text: "10/12" }, { x: 50, text: "SALDO ANTERIOR" }, { x: 400, text: "15,74" }],
      [{ x: 0, text: "10/12" }, { x: 50, text: "PIX RECEBIDO" }, { x: 300, text: "12.204,10" }],
      [{ x: 50, text: "SALDO DA CONTA + LIMITE" }, { x: 400, text: "12.219,84" }],
    ], "10.121.pdf");
    const anterior = { ...novo, id: "original", saldoFinalInformado: 15.74, saldosInformados: [{ data: "2026-12-09", saldo: 20 }, { data: "2026-12-10", saldo: 15.74 }] };
    const umaVez = mesclar([anterior], novo);
    const duasVezes = mesclar(umaVez, novo);
    expect(duasVezes).toHaveLength(1);
    const conta = duasVezes[0];
    expect(conta?.id).toBe("original");
    expect(conta?.transacoes).toHaveLength(1);
    expect(conta?.saldosInformados).toEqual([{ data: "2026-12-09", saldo: 20 }, { data: "2026-12-10", saldo: 12219.84 }]);
    if (!conta) throw new Error("Conta não encontrada");
    expect(ultimoSaldoExtrato(conta)).toEqual({ saldo: 12219.84, data: "2026-12-10", parcial: false });
  });
});