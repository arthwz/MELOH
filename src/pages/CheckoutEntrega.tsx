import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { formatarCelular, formatarCpf, UFS, validarEntrega, type DadosEntrega } from '../../shared/checkout'
import { formatarCep, type OpcaoFrete } from '../../shared/frete'
import { reais } from '../../shared/loja'
import CalculoFrete from '../components/CalculoFrete'
import Campo from '../components/Campo'
import Etapas from '../components/Etapas'
import { useSacola } from '../state/sacola'
import { checkout } from '../state/checkout'

const VAZIO: DadosEntrega = { email: '', nome: '', celular: '', cpf: '', cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '' }

export default function CheckoutEntrega() {
  const nav = useNavigate()
  const { itens, quantidade, cep: cepSacola, frete: freteSacola } = useSacola()
  const [d, setD] = useState<DadosEntrega>(() => checkout.entrega() ?? { ...VAZIO, cep: cepSacola })
  const [frete, setFrete] = useState<OpcaoFrete | null>(() => freteSacola ?? (checkout.frete()?.quantidade === quantidade ? checkout.frete() : null))
  const [erros, setErros] = useState<Partial<Record<keyof DadosEntrega, string>>>({})
  const [erroFrete, setErroFrete] = useState('')

  useEffect(() => { document.title = 'Entrega — MELÔH' }, [])
  useEffect(() => { if (!itens.length) nav('/sacola', { replace: true }) }, [itens.length, nav])

  const mudar = (k: keyof DadosEntrega, v: string) => setD((x) => ({ ...x, [k]: v }))

  // endereço pelo CEP (ViaCEP, serviço público)
  async function preencherEndereco(cep: string) {
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
      const e = await r.json()
      if (e && !e.erro) setD((x) => ({ ...x, cep, rua: e.logradouro || x.rua, bairro: e.bairro || x.bairro, cidade: e.localidade || x.cidade, uf: e.uf || x.uf }))
      else setD((x) => ({ ...x, cep }))
    } catch { setD((x) => ({ ...x, cep })) }
  }

  function continuar(ev: React.FormEvent) {
    ev.preventDefault()
    const e = validarEntrega(d)
    setErros(e)
    setErroFrete(frete ? '' : 'Calcule e escolha o frete.')
    if (Object.keys(e).length || !frete) {
      // foco no primeiro campo com erro
      setTimeout(() => (document.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus(), 0)
      return
    }
    checkout.salvarEntrega(d)
    checkout.salvarFrete(frete, quantidade)
    nav('/checkout/revisao')
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <Etapas atual={1} />
      <h1 className="text-3xl font-light">Entrega</h1>
      <form onSubmit={continuar} noValidate className="mt-8 flex flex-col gap-10">
        <fieldset className="flex flex-col gap-4">
          <legend className="rotulo mb-4">Seus dados</legend>
          <Campo rotulo="E-mail" type="email" autoComplete="email" inputMode="email" placeholder="voce@email.com" value={d.email} onChange={(e) => mudar('email', e.target.value)} erro={erros.email} ajuda="Enviamos a confirmação e o rastreio por aqui." />
          <Campo rotulo="Nome completo" autoComplete="name" value={d.nome} onChange={(e) => mudar('nome', e.target.value)} erro={erros.nome} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Campo rotulo="Celular com DDD" type="tel" autoComplete="tel-national" inputMode="tel" placeholder="(11) 90000-0000" value={d.celular} onChange={(e) => mudar('celular', formatarCelular(e.target.value))} erro={erros.celular} ajuda="Número para contato, se necessário." />
            <Campo rotulo="CPF" inputMode="numeric" placeholder="000.000.000-00" value={d.cpf} onChange={(e) => mudar('cpf', formatarCpf(e.target.value))} erro={erros.cpf} ajuda="Necessário para a nota fiscal." />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="rotulo mb-4">Endereço de entrega</legend>
          <CalculoFrete quantidade={quantidade} cepInicial={d.cep} selecionado={frete}
            onEscolher={(cep, f) => { setFrete(f); if (cep !== d.cep || !d.rua) preencherEndereco(cep) }} />
          {erroFrete && <p role="alert" className="text-erro text-xs">{erroFrete}</p>}
          {d.cep && frete && <p className="text-xs text-cacau" aria-live="polite">Entrega no CEP {formatarCep(d.cep)} · {frete.nome} · {frete.gratis ? 'grátis' : reais(frete.preco)} · chega em até {frete.prazoTotal} dias úteis</p>}
          <Campo rotulo="Rua" autoComplete="address-line1" value={d.rua} onChange={(e) => mudar('rua', e.target.value)} erro={erros.rua} />
          <div className="grid grid-cols-[1fr_2fr] gap-4">
            <Campo rotulo="Número" inputMode="numeric" value={d.numero} onChange={(e) => mudar('numero', e.target.value)} erro={erros.numero} />
            <Campo rotulo="Complemento (opcional)" autoComplete="address-line2" placeholder="Apto, bloco" value={d.complemento} onChange={(e) => mudar('complemento', e.target.value)} />
          </div>
          <Campo rotulo="Bairro" value={d.bairro} onChange={(e) => mudar('bairro', e.target.value)} erro={erros.bairro} />
          <div className="grid grid-cols-[2fr_1fr] gap-4">
            <Campo rotulo="Cidade" autoComplete="address-level2" value={d.cidade} onChange={(e) => mudar('cidade', e.target.value)} erro={erros.cidade} />
            <div>
              <label htmlFor="uf" className="block text-cacau mb-1">Estado</label>
              <select id="uf" autoComplete="address-level1" value={d.uf} onChange={(e) => mudar('uf', e.target.value)} aria-invalid={!!erros.uf}
                className={`w-full min-h-11 px-2 bg-cru border ${erros.uf ? 'border-erro' : 'border-areia'}`}>
                <option value="">UF</option>{UFS.map((u) => <option key={u}>{u}</option>)}
              </select>
              {erros.uf && <p className="text-erro text-xs mt-1">{erros.uf}</p>}
            </div>
          </div>
        </fieldset>

        <div>
          <button type="submit" className="btn btn-principal w-full">Revisar o pedido</button>
          <Link to="/sacola" className="link block text-center mt-4">Voltar para a sacola</Link>
          <p className="text-xs text-cacau mt-6">Usamos seus dados só para entregar o pedido e emitir a nota fiscal. Veja a <Link to="/privacidade" className="link">política de privacidade</Link>.</p>
        </div>
      </form>
    </div>
  )
}
