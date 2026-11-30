import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { formatarCelular, formatarCpf, UFS, validarEntrega, type DadosEntrega } from '../../shared/checkout'
import { cepValido, formatarCep, limparCep, type OpcaoFrete } from '../../shared/frete'
import { DIAS_PRODUCAO } from '../../shared/loja'
import Campo from '../components/Campo'
import Etapas from '../components/Etapas'
import ListaFrete from '../components/ListaFrete'
import ResumoRecolhido from '../components/ResumoRecolhido'
import Secao from '../components/Secao'
import CabecalhoPagina from '../components/CabecalhoPagina'
import { useSacola } from '../state/sacola'
import { checkout } from '../state/checkout'

const VAZIO: DadosEntrega = { email: '', nome: '', celular: '', cpf: '', cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '' }

export default function CheckoutEntrega() {
  const nav = useNavigate()
  const { itens, quantidade, cep: cepSacola, frete: freteSacola } = useSacola()
  const [d, setD] = useState<DadosEntrega>(() => checkout.entrega() ?? { ...VAZIO, cep: formatarCep(cepSacola) })
  const [opcoes, setOpcoes] = useState<OpcaoFrete[]>([])
  const [frete, setFrete] = useState<OpcaoFrete | null>(() => freteSacola ?? (checkout.frete()?.quantidade === quantidade ? checkout.frete() : null))
  const [erros, setErros] = useState<Partial<Record<keyof DadosEntrega, string>>>({})
  const [erroFrete, setErroFrete] = useState('')
  const [buscando, setBuscando] = useState(false)
  const ultimoCep = useRef('')

  useEffect(() => { document.title = 'Entrega — MELÔH' }, [])
  useEffect(() => { if (!itens.length) nav('/sacola', { replace: true }) }, [itens.length, nav])

  const mudar = (k: keyof DadosEntrega, v: string) => setD((x) => ({ ...x, [k]: v }))

  // CEP completo → endereço (ViaCEP) + opções de frete (SuperFrete, pelo servidor)
  useEffect(() => {
    const cep = limparCep(d.cep)
    if (!cepValido(cep) || cep === ultimoCep.current) return
    ultimoCep.current = cep
    setErroFrete(''); setBuscando(true)
    fetch(`https://viacep.com.br/ws/${cep}/json/`).then((r) => r.json()).then((e) => {
      if (e && !e.erro) setD((x) => ({ ...x, rua: x.rua || e.logradouro || '', bairro: x.bairro || e.bairro || '', cidade: e.localidade || x.cidade, uf: e.uf || x.uf }))
    }).catch(() => {})
    fetch('/api/frete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cep, quantidade }) })
      .then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'Não foi possível calcular o frete.'); return j.opcoes as OpcaoFrete[] })
      .then((ops) => { setOpcoes(ops); setFrete((f) => ops.find((o) => o.id === f?.id) ?? ops[0] ?? null) })
      .catch((e) => { setOpcoes([]); setFrete(null); setErroFrete((e as Error).message) })
      .finally(() => setBuscando(false))
  }, [d.cep, quantidade])

  function continuar(ev: React.FormEvent) {
    ev.preventDefault()
    const e = validarEntrega(d)
    setErros(e)
    if (!frete && !Object.keys(e).length) setErroFrete('Escolha uma opção de frete.')
    if (Object.keys(e).length || !frete) {
      setTimeout(() => (document.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus(), 0)
      return
    }
    checkout.salvarEntrega(d)
    checkout.salvarFrete(frete, quantidade)
    nav('/checkout/revisao')
  }

  if (!itens.length) return null
  return (
    <form onSubmit={continuar} noValidate>
      <CabecalhoPagina titulo="Finalizar pedido" voltarPara="/sacola" />
      <div className="mx-auto max-w-[1440px] md:px-16 md:pt-14">
        <h1 className="sr-only md:not-sr-only md:block md:text-[40px] md:leading-[48px] font-extralight tracking-[-.01em] md:mb-6">Finalizar pedido</h1>
        <div className="md:max-w-[808px]"><Etapas atual={1} /></div>
      </div>
      <div className="mx-auto max-w-[1440px] md:px-16 md:pt-8 md:pb-24 md:flex md:gap-16 md:items-start">
        <div className="px-5 pt-4 pb-2 md:hidden"><ResumoRecolhido itens={itens} /></div>

        <div className="md:flex-1">
          <Secao titulo="Seus dados" descricao="Rápido: só o que precisamos para entregar e emitir a nota.">
            <Campo rotulo="E-mail" type="email" autoComplete="email" inputMode="email" placeholder="voce@email.com" value={d.email} onChange={(e) => mudar('email', e.target.value)} erro={erros.email} />
            <Campo rotulo="Nome completo" autoComplete="name" placeholder="Como está no seu documento" value={d.nome} onChange={(e) => mudar('nome', e.target.value)} erro={erros.nome} />
            <div className="grid md:grid-cols-2 gap-4">
              <Campo rotulo="Celular com DDD" type="tel" autoComplete="tel-national" inputMode="tel" placeholder="(11) 90000-0000" value={d.celular} onChange={(e) => mudar('celular', formatarCelular(e.target.value))} erro={erros.celular} ajuda="Usado só se precisarmos falar com você sobre o pedido." />
              <Campo rotulo="CPF" inputMode="numeric" placeholder="000.000.000-00" value={d.cpf} onChange={(e) => mudar('cpf', formatarCpf(e.target.value))} erro={erros.cpf} ajuda="Necessário para a nota fiscal." />
            </div>
          </Secao>

          <Secao titulo="Endereço de entrega">
            <div className="flex items-end gap-3">
              <Campo className="w-[234px]" rotulo="CEP" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={d.cep} maxLength={9}
                onChange={(e) => mudar('cep', formatarCep(e.target.value.replace(/\D/g, '').slice(0, 8)) || e.target.value.replace(/\D/g, '').slice(0, 8))} erro={erros.cep} />
              <a href="https://buscacepinter.correios.com.br/" target="_blank" rel="noreferrer" className="text-[12px] text-taupe underline underline-offset-2 min-h-12 flex items-center">Não sei meu CEP</a>
            </div>
            <Campo rotulo="Rua" autoComplete="address-line1" placeholder="Preenchida pelo CEP" value={d.rua} onChange={(e) => mudar('rua', e.target.value)} erro={erros.rua} />
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Número" inputMode="numeric" placeholder="123" value={d.numero} onChange={(e) => mudar('numero', e.target.value)} erro={erros.numero} />
              <Campo rotulo="Complemento" autoComplete="address-line2" placeholder="Apto, bloco" value={d.complemento} onChange={(e) => mudar('complemento', e.target.value)} />
            </div>
            <Campo rotulo="Bairro" placeholder="Preenchido pelo CEP" value={d.bairro} onChange={(e) => mudar('bairro', e.target.value)} erro={erros.bairro} />
            <div className="grid grid-cols-[1fr_72px] md:grid-cols-[1fr_120px] gap-3">
              <Campo rotulo="Cidade" autoComplete="address-level2" placeholder="Preenchida pelo CEP" value={d.cidade} onChange={(e) => mudar('cidade', e.target.value)} erro={erros.cidade} />
              <div className="flex flex-col gap-1.5">
                <label htmlFor="uf" className="text-[12px] font-medium text-cacau">UF</label>
                <select id="uf" autoComplete="address-level1" value={d.uf} onChange={(e) => mudar('uf', e.target.value)} aria-invalid={!!erros.uf}
                  className={`min-h-12 px-2 text-[14px] rounded-[2px] bg-cru border ${erros.uf ? 'border-erro border-[1.5px]' : 'border-areia'}`}>
                  <option value="">—</option>{UFS.map((u) => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
            {erros.uf && <p className="text-[12px] text-erro -mt-2">{erros.uf}</p>}
          </Secao>

          <Secao titulo="Frete" descricao={opcoes.length ? undefined : 'As opções aparecem depois que você informa o CEP.'} className="md:border-b-0">
            {buscando && <p role="status" className="text-[13px] text-cacau">Calculando o frete…</p>}
            <ListaFrete opcoes={opcoes} selecionado={frete} onEscolher={(o) => { setFrete(o); setErroFrete('') }} />
            {erroFrete && <p role="alert" className="text-[12px] text-erro">{erroFrete}</p>}
            <div className="bg-argila rounded-[2px] p-4 flex flex-col gap-1">
              <p className="text-[13px] font-medium">Prazo total</p>
              <p className="text-[12px] leading-[18px] text-cacau">{frete ? `Até ${frete.prazoTotal} dias úteis: ` : ''}{DIAS_PRODUCAO} dias úteis de produção, mais o prazo do frete escolhido.</p>
            </div>
          </Secao>
        </div>

        <aside className="md:w-[440px] md:shrink-0 md:bg-linho md:rounded-[2px] md:p-3 md:sticky md:top-6">
          <div className="hidden md:block"><ResumoRecolhido itens={itens} /></div>
          <div className="bg-cru md:bg-transparent border-t border-fio md:border-0 px-5 pt-4 pb-7 md:pb-6 flex flex-col gap-3">
            <button type="submit" className="btn btn-principal w-full">Revisar o pedido</button>
            <p className="text-[12px] text-cacau text-center">Etapa 1 de 3. Você ainda revisa tudo antes de confirmar.</p>
          </div>
        </aside>
      </div>
    </form>
  )
}
