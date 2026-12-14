import { describe, expect, test } from "vitest";
import { resumirEstoque } from "./estoque";

describe("resumirEstoque", () => {
  test("soma o Custo Total dos veículos com placa", () => {
    const r = resumirEstoque([["Relatório"], ["Placa", "Total"], ["ABC1D23", 1000.5], ["XYZ9K87", "2.000,50"], ["", 999]]);
    expect(r).toMatchObject({ total: 3001, veiculos: 2 });
  });
  test("considera apenas situações Estoque e Venda quando há Situação e Dias de Estoque", () => {
    const r = resumirEstoque([["Placa", "Situação", "Dias de Estoque", "Valor de compra"], ["A", "Estoque", 3, 100], ["B", "Vendido", 1, 500], ["C", "Venda", 2, 50]]);
    expect(r).toMatchObject({ total: 150, veiculos: 2 });
  });
});
