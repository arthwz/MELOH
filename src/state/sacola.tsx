import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Cor, Ferragem, ItemSacola } from '../../shared/loja'
import type { OpcaoFrete } from '../../shared/frete'

interface SacolaCtx {
  itens: ItemSacola[]
  adicionar: (cor: Cor, ferragem: Ferragem) => void
  remover: (i: number) => void
  alterarQuantidade: (i: number, q: number) => void
  limpar: () => void
  quantidade: number
  cep: string
  frete: OpcaoFrete | null
  escolherFrete: (cep: string, f: OpcaoFrete | null) => void
}

const Ctx = createContext<SacolaCtx | null>(null)
const CHAVE = 'meloh:sacola'

function ler(): ItemSacola[] {
  try { return JSON.parse(localStorage.getItem(CHAVE) || '[]') } catch { return [] }
}

export function SacolaProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemSacola[]>(ler)
  const [cep, setCep] = useState<string>(() => { try { return localStorage.getItem('meloh:cep') || '' } catch { return '' } })
  const [frete, setFrete] = useState<OpcaoFrete | null>(null)
  const qtd = itens.reduce((s, i) => s + i.quantidade, 0)
  // quantidade mudou → o frete precisa ser recalculado
  useEffect(() => { setFrete(null) }, [qtd])
  useEffect(() => { try { localStorage.setItem('meloh:cep', cep) } catch { /* modo privado */ } }, [cep])
  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(itens)) } catch { /* modo privado */ } }, [itens])

  const valor = useMemo<SacolaCtx>(() => ({
    itens,
    quantidade: qtd,
    cep,
    frete,
    escolherFrete: (c, f) => { setCep(c); setFrete(f) },
    adicionar: (cor, ferragem) => setItens((a) => {
      const i = a.findIndex((x) => x.cor === cor && x.ferragem === ferragem)
      if (i >= 0) return a.map((x, j) => (j === i ? { ...x, quantidade: x.quantidade + 1 } : x))
      return [...a, { cor, ferragem, quantidade: 1 }]
    }),
    remover: (i) => setItens((a) => a.filter((_, j) => j !== i)),
    alterarQuantidade: (i, q) => setItens((a) => (q < 1 ? a.filter((_, j) => j !== i) : a.map((x, j) => (j === i ? { ...x, quantidade: q } : x)))),
    limpar: () => setItens([]),
  }), [itens, qtd, cep, frete])

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useSacola() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useSacola precisa estar dentro de <SacolaProvider>')
  return c
}
