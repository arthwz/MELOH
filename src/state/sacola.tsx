import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Cor, Ferragem, ItemSacola } from '../../shared/loja'

interface SacolaCtx {
  itens: ItemSacola[]
  adicionar: (cor: Cor, ferragem: Ferragem) => void
  remover: (i: number) => void
  alterarQuantidade: (i: number, q: number) => void
  limpar: () => void
  quantidade: number
}

const Ctx = createContext<SacolaCtx | null>(null)
const CHAVE = 'meloh:sacola'

function ler(): ItemSacola[] {
  try { return JSON.parse(localStorage.getItem(CHAVE) || '[]') } catch { return [] }
}

export function SacolaProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemSacola[]>(ler)
  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(itens)) } catch { /* modo privado */ } }, [itens])

  const valor = useMemo<SacolaCtx>(() => ({
    itens,
    quantidade: itens.reduce((s, i) => s + i.quantidade, 0),
    adicionar: (cor, ferragem) => setItens((a) => {
      const i = a.findIndex((x) => x.cor === cor && x.ferragem === ferragem)
      if (i >= 0) return a.map((x, j) => (j === i ? { ...x, quantidade: x.quantidade + 1 } : x))
      return [...a, { cor, ferragem, quantidade: 1 }]
    }),
    remover: (i) => setItens((a) => a.filter((_, j) => j !== i)),
    alterarQuantidade: (i, q) => setItens((a) => (q < 1 ? a.filter((_, j) => j !== i) : a.map((x, j) => (j === i ? { ...x, quantidade: q } : x)))),
    limpar: () => setItens([]),
  }), [itens])

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useSacola() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useSacola precisa estar dentro de <SacolaProvider>')
  return c
}
