import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Car, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buscarEstoque } from '@/lib/estoque.functions';
import { fmt } from '@/lib/extrato/store';

export function EstoqueCard() {
  const fn = useServerFn(buscarEstoque);
  const q = useQuery({ queryKey: ['estoque-central'], queryFn: () => fn(), staleTime: 5 * 60_000 });
  const r = q.data;
  return <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border bg-card p-4">
    <div className="min-w-0">
      <p className="flex items-center gap-2 text-xs text-muted-foreground"><Car className="size-4 shrink-0"/>Estoque de veículos · base Pedido de Venda</p>
      {q.isLoading ? <p className="mt-1 text-muted-foreground">Carregando estoque…</p>
        : r?.ok ? <><p className="num mt-1 text-xl font-semibold">{fmt(r.data.total)}</p><p className="truncate text-xs text-muted-foreground">{r.data.veiculos} veículos{r.data.importadoEm ? ` · atualizado em ${new Date(r.data.importadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : ''}</p></>
        : <p className="mt-1 text-sm text-debit">{r && !r.ok ? r.erro : 'Não foi possível carregar o estoque.'}</p>}
    </div>
    <Button size="sm" variant="outline" aria-label="Atualizar estoque" disabled={q.isFetching} onClick={() => void q.refetch()}><RefreshCw className={`size-4 ${q.isFetching ? 'animate-spin' : ''}`}/></Button>
  </div>;
}
