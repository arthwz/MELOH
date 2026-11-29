import type { DadosEntrega } from '../../shared/checkout'
import type { OpcaoFrete } from '../../shared/frete'

// Dados do checkout ficam só nesta aba (sessionStorage) e somem ao fechá-la.
const ler = <T,>(k: string): T | null => { try { return JSON.parse(sessionStorage.getItem(k) || 'null') } catch { return null } }
const gravar = (k: string, v: unknown) => { try { sessionStorage.setItem(k, JSON.stringify(v)) } catch { /* modo privado */ } }

export const checkout = {
  entrega: () => ler<DadosEntrega>('meloh:entrega'),
  salvarEntrega: (e: DadosEntrega) => gravar('meloh:entrega', e),
  frete: () => ler<OpcaoFrete & { quantidade: number }>('meloh:frete'),
  salvarFrete: (f: OpcaoFrete, quantidade: number) => gravar('meloh:frete', { ...f, quantidade }),
  limpar: () => { try { sessionStorage.removeItem('meloh:entrega'); sessionStorage.removeItem('meloh:frete') } catch { /* */ } },
}
