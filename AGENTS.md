<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep date-specific treasury calculations in `src/lib/tratativas.ts` and test them independently; historical reports must never use statement balances dated after the selected day.
- Treasury date controls must trigger an explicit reload even when selecting the same date; the expense scope is shared by the query, calculations and report snapshot to prevent inconsistent totals.
- Use `ultimoSaldoExtrato` from the treasury calculation module for current statement balances across dashboard, forecasts and reports; it rolls forward posted transactions from the latest dated balance without treating calculated balances as bank-confirmed balances.
- Mark authoritative Omni summaries in the parser and refresh only their dated closing balance when merging a reimport; this repairs previously read balances without duplicating transactions or removing history.
- The Tratativas report uses the existing forecasts and transfers with a printable approval form; printing isolates that report from the dashboard. Board approval also happens online: a token-gated public page (/demonstrativo/$token) reads a frozen snapshot from public.demonstrativos via /api/public/demonstrativo/$token (admin client, token is the only credential, one decision per report).
- Device-email sharing is browser-only: copy formatted report HTML or download a self-contained HTML file and open a mailto draft; never send report data through managed app email services for this flow.
- The dashboard executive report reuses the dashboard's selected accounts and calculated indicators, keeping report rendering separate from financial calculations.
- Forecast spreadsheet import is shared by the top-level picker and file-drop flow so both save identical forecast data; the forecast tab only displays and manages those data.
- Daily balance drilldowns show posted transactions for the selected account, date and credit/debit scope through the shared transaction table; opening and closing balances stay separate from transaction totals to avoid implying they are daily sums.
- Financial plan accounts (plano_contas) and category→account mapping (plano_categorias) are admin-writable, team-readable; the Fluxo tab groups forecasts via fluxoPorPlano in src/lib/plano.ts so screen, report and Excel share one structure.
- The dashboard groups realized data by financial-plan account (totaisPorPlano) and its executive report is a forecast (itensForecast: realized up to today, forecasts after) rendered with FluxoPlano, so dashboard, Fluxo and report share one plan structure.
- Tratativas payment selection (unchecked ids, titles pulled from other dates, manual titles) is stored per day in public.tratativa_selecao, team-shared with realtime; only checked titles feed totals, report and director link (montarPagamentos in src/lib/tratativas.ts).
- Per-user tab/import/backup permissions live in public.permissoes_usuario (admin-writable, own-row readable); no row means full access and admins always have everything (permissoesEfetivas in src/lib/permissoes.ts) so new users are never locked out.
- Patrimonial analysis (Patrimônio tab) computes a managerial balance sheet in src/lib/patrimonio.ts from statements, realized data and forecasts without fabricating missing accounting balances; shared assumptions and optional manual balances persist in public.patrimonio_config with team RLS and realtime.
- The primary Patrimônio view uses the independently tested daily/monthly matrix in src/lib/patrimonio-grupos.ts; admin-managed groups map financial-plan IDs in a single shared patrimonio_agrupamentos row, leaving the cash-flow plan unchanged and enforcing one group per plan through reassignment. Variation is last displayed bucket minus first, not a scenario comparison; the detailed balance sheet remains secondary.
- Vehicle stock total in Patrimônio comes from the central base in Pedido de Venda (/api/public/stock-export, header x-stock-key = PEDIDO_VENDA_STOCK_KEY) via buscarEstoque; totals follow the Estoque Seminovos rule in src/lib/estoque.ts so all linked tools show the same figure.
