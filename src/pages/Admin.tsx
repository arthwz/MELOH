import { useCallback, useEffect, useState } from 'react'
import Campo from '../components/Campo'
import { reais } from '../../shared/loja'

/** Área da loja (Andrea): pedidos pagos, dados para a etiqueta e marcação de envio. Senha: ADMIN_SENHA. */

interface Pedido {
  id: string; numero: number; status: 'pago' | 'em_producao' | 'enviado' | 'entregue'
  criado_em: string; pago_em: string | null; enviado_em: string | null; entregue_em: string | null
  nome: string | null; email: string | null; celular: string | null; cpf: string | null
  cep: string | null; rua: string | null; numero_endereco: string | null; complemento: string | null; bairro: string | null; cidade: string | null; uf: string | null
  frete_servico: string | null; frete_prazo_dias: number | null; sacola_presente: boolean; forma_pagamento: string; total: number
  codigo_rastreio: string | null; email_envio_em: string | null
  devolucao_pedida_em: string | null; devolucao_tipo: 'arrependimento' | 'troca' | null; devolucao_mensagem: string | null
  itens_pedido: { cor: string; ferragem: string; quantidade: number }[]
}

const ROTULO: Record<Pedido['status'], string> = { pago: 'Pago · fazer a bolsa', em_producao: 'Em produção', enviado: 'Enviado', entregue: 'Entregue' }
const data = (s: string | null) => (s ? new Date(s).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '')
const cpfFmt = (c: string | null) => (c && c.length === 11 ? `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6, 9)}-${c.slice(9)}` : c ?? '')
const cepFmt = (c: string | null) => (c && c.length === 8 ? `${c.slice(0, 5)}-${c.slice(5)}` : c ?? '')
const celFmt = (c: string | null) => (c && c.length === 11 ? `(${c.slice(0, 2)}) ${c.slice(2, 7)}-${c.slice(7)}` : c ?? '')

function CartaoPedido({ p, acao }: { p: Pedido; acao: (id: string, a: string, codigo?: string) => Promise<string | null> }) {
  const [codigo, setCodigo] = useState(p.codigo_rastreio ?? '')
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const rodar = async (a: string) => {
    setErro(''); setAviso(''); setOcupado(true)
    const r = await acao(p.id, a, codigo)
    setOcupado(false)
    if (r && r.startsWith('!')) setErro(r.slice(1)); else if (r) setAviso(r)
  }
  const endereco = [`${p.rua ?? ''}, ${p.numero_endereco ?? ''}${p.complemento ? ` · ${p.complemento}` : ''}`, `${p.bairro ?? ''} · ${p.cidade ?? ''}/${p.uf ?? ''}`, `CEP ${cepFmt(p.cep)}`]
  const copiar = () => navigator.clipboard?.writeText([p.nome, `CPF ${cpfFmt(p.cpf)}`, ...endereco, celFmt(p.celular)].join('\n')).then(() => setAviso('Dados copiados.'))

  return (
    <li className="bg-cru border border-areia rounded-[2px] p-4 md:p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[16px] font-medium">Pedido nº {p.numero} <span className="text-cacau font-normal text-[13px]">· {data(p.pago_em || p.criado_em)}</span></h2>
        <span className={`text-[12px] font-medium px-2 py-1 rounded-[2px] ${p.status === 'pago' ? 'bg-grafite text-cru' : 'bg-argila'}`}>{ROTULO[p.status]}</span>
      </div>
      {p.devolucao_pedida_em && (
        <div role="note" className="border-[1.5px] border-erro rounded-[2px] p-3 text-[13px] leading-[20px]">
          <p className="font-medium text-erro">{p.devolucao_tipo === 'troca' ? 'Troca pedida' : 'Desistência pedida (7 dias)'} em {data(p.devolucao_pedida_em)}</p>
          {p.devolucao_mensagem && <p className="mt-1">“{p.devolucao_mensagem}”</p>}
          <p className="mt-1 text-cacau">Responda em até 5 dias. {p.devolucao_tipo === 'troca' ? 'Combine a nova cor e mande o código de postagem.' : 'Mande o código de postagem (frete por conta da loja) e devolva o valor total pago, com o frete, no Mercado Pago.'}</p>
        </div>
      )}
      <ul className="text-[14px] leading-[22px]">
        {p.itens_pedido.map((i) => <li key={i.cor + i.ferragem}><strong className="font-medium">{i.quantidade}× {i.cor}</strong> · ferragem {i.ferragem.toLowerCase()}</li>)}
        {p.sacola_presente && <li className="text-taupe font-medium">+ sacola de presente</li>}
      </ul>
      <div className="text-[13px] leading-[20px] text-cacau bg-linho p-3 rounded-[2px]">
        <p className="text-grafite font-medium">{p.nome}</p>
        <p>CPF {cpfFmt(p.cpf)} · {celFmt(p.celular)}</p>
        {endereco.map((l) => <p key={l}>{l}</p>)}
        <p className="mt-1">Frete: <strong className="font-medium text-grafite">{p.frete_servico}</strong> · total {reais(p.total)} ({p.forma_pagamento === 'pix' ? 'Pix' : 'cartão/boleto'})</p>
        <button onClick={copiar} className="mt-2 text-[12px] font-medium text-taupe underline underline-offset-4 min-h-11 md:min-h-0">Copiar dados para a etiqueta</button>
      </div>

      {p.status === 'pago' && (
        <button disabled={ocupado} onClick={() => rodar('producao')} className="btn btn-contorno">Comecei a fazer esta bolsa</button>
      )}
      {(p.status === 'pago' || p.status === 'em_producao' || p.status === 'enviado') && (
        <div className="flex flex-col gap-2">
          <Campo rotulo={p.status === 'enviado' ? 'Código de rastreio (já enviado)' : 'Código de rastreio'} value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            placeholder="Ex.: AB123456789BR" autoCapitalize="characters" autoComplete="off" />
          {p.status !== 'enviado' && (
            <button disabled={ocupado || codigo.trim().length < 8} onClick={() => rodar('enviado')} className="btn btn-principal">
              {ocupado ? 'Salvando…' : 'Marcar como enviado e avisar a cliente'}
            </button>
          )}
          {p.status === 'enviado' && (
            <div className="flex flex-col gap-2">
              <p className="text-[12px] text-cacau">Enviado em {data(p.enviado_em)}. {p.email_envio_em ? 'A cliente recebeu o e-mail com o código.' : 'O e-mail ainda não foi enviado.'}</p>
              {codigo !== (p.codigo_rastreio ?? '') && <button disabled={ocupado} onClick={() => rodar('enviado')} className="btn btn-contorno">Corrigir o código</button>}
              <button disabled={ocupado} onClick={() => rodar('entregue')} className="btn btn-contorno">Marcar como entregue</button>
            </div>
          )}
        </div>
      )}
      {p.status === 'entregue' && <p className="text-[12px] text-cacau">Entregue em {data(p.entregue_em)} · rastreio {p.codigo_rastreio}</p>}
      {erro && <p role="alert" className="text-[13px] text-erro">{erro}</p>}
      {aviso && <p role="status" className="text-[13px] text-taupe font-medium">{aviso}</p>}
    </li>
  )
}

export default function Admin() {
  const [senha, setSenha] = useState(() => { try { return sessionStorage.getItem('meloh:admin') || '' } catch { return '' } })
  const [digitada, setDigitada] = useState('')
  const [pedidos, setPedidos] = useState<Pedido[] | null>(null)
  const [erro, setErro] = useState('')
  const [filtro, setFiltro] = useState<'abertos' | 'todos'>('abertos')

  useEffect(() => {
    document.title = 'Pedidos — MELÔH'
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m)
    return () => { m.remove() }
  }, [])

  const carregar = useCallback(async (s: string) => {
    setErro('')
    const r = await fetch('/api/admin', { headers: { Authorization: `Bearer ${encodeURIComponent(s.trim())}` } })
    const d = await r.json().catch(() => ({}))
    if (r.status === 401) { setSenha(''); try { sessionStorage.removeItem('meloh:admin') } catch { /* */ } setErro('Senha incorreta.'); return }
    if (r.status === 429) { setSenha(''); try { sessionStorage.removeItem('meloh:admin') } catch { /* */ } setErro(d.erro || 'Muitas tentativas. Aguarde 15 minutos.'); return }
    if (!r.ok) { setErro(d.erro || 'Não foi possível carregar.'); return }
    setPedidos(d.pedidos)
  }, [])

  useEffect(() => { if (senha) carregar(senha) }, [senha, carregar])

  const acao = async (id: string, a: string, codigo?: string): Promise<string | null> => {
    const r = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${encodeURIComponent(senha.trim())}` }, body: JSON.stringify({ id, acao: a, codigo }) })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) return '!' + (d.erro || 'Não foi possível salvar.')
    await carregar(senha)
    if (a === 'enviado') return d.emailEnviado ? 'Pronto! A cliente recebeu o e-mail com o código.' : 'Código salvo.'
    return 'Salvo.'
  }

  if (!senha)
    return (
      <div className="px-5 py-14 flex justify-center">
        <form className="w-full max-w-[360px] flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); try { sessionStorage.setItem('meloh:admin', digitada) } catch { /* */ } setSenha(digitada) }}>
          <h1 className="text-[28px] font-extralight">Pedidos da loja</h1>
          <Campo rotulo="Senha" type="password" autoComplete="current-password" value={digitada} onChange={(e) => setDigitada(e.target.value)} erro={erro || undefined} />
          <button className="btn btn-principal" disabled={!digitada}>Entrar</button>
        </form>
      </div>
    )

  const lista = (pedidos ?? []).filter((p) => filtro === 'todos' || p.status !== 'entregue')
  const aFazer = (pedidos ?? []).filter((p) => p.status === 'pago' || p.status === 'em_producao').length
  return (
    <div className="mx-auto max-w-[760px] px-5 py-8 md:py-12 flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] md:text-[34px] font-extralight">Pedidos</h1>
          <p className="text-[13px] text-cacau">{pedidos ? `${aFazer} ${aFazer === 1 ? 'bolsa para fazer ou enviar' : 'bolsas para fazer ou enviar'}` : 'Carregando…'}</p>
        </div>
        <div className="flex gap-2">
          <button className="chip" aria-pressed={filtro === 'abertos'} onClick={() => setFiltro('abertos')}>Em aberto</button>
          <button className="chip" aria-pressed={filtro === 'todos'} onClick={() => setFiltro('todos')}>Todos</button>
          <button className="chip" onClick={() => carregar(senha)}>Atualizar</button>
        </div>
      </div>
      {erro && <p role="alert" className="text-[13px] text-erro">{erro}</p>}
      {pedidos && !lista.length && <p className="text-[14px] text-cacau">Nenhum pedido {filtro === 'abertos' ? 'em aberto' : 'nos últimos 90 dias'}.</p>}
      <ul className="flex flex-col gap-4">{lista.map((p) => <CartaoPedido key={p.id + p.status} p={p} acao={acao} />)}</ul>
      <button className="text-[12px] text-cacau underline underline-offset-4 w-fit" onClick={() => { try { sessionStorage.removeItem('meloh:admin') } catch { /* */ } setSenha(''); setPedidos(null) }}>Sair</button>
    </div>
  )
}
