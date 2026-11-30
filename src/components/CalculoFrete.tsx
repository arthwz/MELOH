import { useEffect, useId, useState } from 'react'
import { cepValido, formatarCep, limparCep, type OpcaoFrete } from '../../shared/frete'
import { reais } from '../../shared/loja'

interface Props {
  quantidade: number
  cepInicial?: string
  /** Se informado, as opções viram escolha (sacola). Sem ele, só mostra (página do produto). */
  selecionado?: OpcaoFrete | null
  onEscolher?: (cep: string, opcao: OpcaoFrete | null) => void
  /** Visual do cartão "Feita para você" do produto (campo arredondado + "Calcular" em texto). */
  compacto?: boolean
}

export default function CalculoFrete({ quantidade, cepInicial = '', selecionado, onEscolher, compacto }: Props) {
  const id = useId()
  const [cep, setCep] = useState(formatarCep(cepInicial))
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [opcoes, setOpcoes] = useState<OpcaoFrete[]>([])

  // Sem <form>: este componente fica dentro do formulário de entrega,
  // e formulário dentro de formulário faz o navegador recarregar a página.
  async function calcular() {
    setErro('')
    if (!cepValido(cep)) { setErro('Digite um CEP com 8 números.'); return }
    setCarregando(true)
    try {
      const r = await fetch('/api/frete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cep: limparCep(cep), quantidade }) })
      const dados = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(dados.erro || 'Não foi possível calcular o frete agora.')
      setOpcoes(dados.opcoes)
      onEscolher?.(limparCep(cep), dados.opcoes[0] ?? null) // já escolhe a mais barata
    } catch (err) {
      setOpcoes([]); onEscolher?.(limparCep(cep), null)
      setErro((err as Error).message)
    } finally { setCarregando(false) }
  }

  // recalcula sozinho quando a quantidade muda e já havia CEP
  useEffect(() => { if (cepValido(cep) && opcoes.length) calcular() }, [quantidade]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div className={`flex items-end ${compacto ? 'gap-2.5 md:gap-4 items-center' : 'gap-2'}`}>
        <div className="flex-1">
          <label htmlFor={id} className={compacto ? 'sr-only' : 'block text-cacau mb-1'}>CEP de entrega</label>
          <input id={id} inputMode="numeric" autoComplete="postal-code" placeholder={compacto ? 'Digite seu CEP' : '00000-000'} value={cep} maxLength={9}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); calcular() } }}
            aria-invalid={!!erro} aria-describedby={erro ? `${id}-erro` : undefined}
            onChange={(e) => setCep(formatarCep(e.target.value.replace(/\D/g, '').slice(0, 8)) || e.target.value.replace(/\D/g, '').slice(0, 8))}
            className={`w-full bg-cru border ${erro ? 'border-erro' : 'border-areia'} placeholder:text-[#756C61] ${compacto ? 'min-h-11 text-[13px] px-4 rounded-full md:rounded-[2px] md:min-h-[46px]' : 'min-h-12 text-[14px] px-3.5 rounded-[2px]'}`} />
        </div>
        {compacto
          ? <button type="button" onClick={calcular} disabled={carregando} className="min-h-11 px-1 text-[12px] md:text-[13px] font-medium tracking-[.06em] md:tracking-normal underline underline-offset-4 disabled:opacity-50">{carregando ? 'Calculando…' : 'Calcular'}</button>
          : <button type="button" onClick={calcular} disabled={carregando} className="min-h-12 w-[104px] shrink-0 rounded-[2px] bg-grafite text-cru text-[12px] font-medium tracking-[.06em] disabled:opacity-60">{carregando ? 'Calculando…' : 'Calcular'}</button>}
      </div>
      {!compacto && <a href="https://buscacepinter.correios.com.br/" target="_blank" rel="noreferrer" className="link text-xs inline-block mt-2">Não sei meu CEP</a>}
      {erro && <p id={`${id}-erro`} role="alert" className="text-erro mt-2">{erro}</p>}

      {opcoes.length > 0 && (
        <fieldset className="mt-4" aria-live="polite">
          <legend className="sr-only">Opções de frete</legend>
          <ul className="flex flex-col gap-2">
            {opcoes.map((o) => {
              const ativo = selecionado?.id === o.id
              const conteudo = (
                <>
                  <span className="flex-1"><span className="font-medium">{o.nome}</span><span className="block text-cacau text-xs">Chega em até {o.prazoTotal} dias úteis (3 de produção + {o.prazoFrete} de transporte)</span></span>
                  <span>{o.gratis ? 'Grátis' : reais(o.preco)}</span>
                </>
              )
              return (
                <li key={o.id}>
                  {onEscolher ? (
                    <label className={`flex items-center gap-3 p-3 border cursor-pointer min-h-11 ${ativo ? 'border-grafite border-[1.5px]' : 'border-areia'}`}>
                      <input type="radio" name={`${id}-frete`} checked={ativo} onChange={() => onEscolher(limparCep(cep), o)} className="accent-grafite size-4" />
                      {conteudo}
                    </label>
                  ) : <div className="flex items-center gap-3 p-3 border border-areia">{conteudo}</div>}
                </li>
              )
            })}
          </ul>
        </fieldset>
      )}
    </div>
  )
}
