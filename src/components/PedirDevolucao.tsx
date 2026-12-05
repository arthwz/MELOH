import { useState } from 'react'
import { Link } from 'react-router'

/** Desistência (7 dias, CDC art. 49) ou troca, pedida pela própria página do pedido. */
export default function PedirDevolucao({ id, jaPedido, tipoPedido }: { id: string; jaPedido: boolean; tipoPedido?: string | null }) {
  const [aberto, setAberto] = useState(false)
  const [tipo, setTipo] = useState<'arrependimento' | 'troca'>('arrependimento')
  const [mensagem, setMensagem] = useState('')
  const [estado, setEstado] = useState<'ocioso' | 'enviando' | 'feito'>(jaPedido ? 'feito' : 'ocioso')
  const [feitoTipo, setFeitoTipo] = useState(tipoPedido ?? 'arrependimento')
  const [erro, setErro] = useState('')

  async function enviar() {
    setErro(''); setEstado('enviando')
    try {
      const r = await fetch('/api/devolucao', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, tipo, mensagem }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.erro || 'Não foi possível enviar agora. Tente de novo.')
      setFeitoTipo(tipo); setEstado('feito')
    } catch (e) { setErro((e as Error).message); setEstado('ocioso') }
  }

  if (estado === 'feito')
    return (
      <section className="px-5 md:px-0 py-6 flex flex-col gap-2 border-b border-fio" role="status">
        <h2 className="text-[15px] font-medium">{feitoTipo === 'troca' ? 'Troca solicitada' : 'Devolução solicitada'}</h2>
        <p className="text-[13px] leading-5 text-cacau">Recebemos o seu pedido e mandamos a confirmação por e-mail. Respondemos em até 5 dias, normalmente no mesmo dia.</p>
      </section>
    )

  return (
    <section className="px-5 md:px-0 py-6 flex flex-col gap-3 border-b border-fio">
      <h2 className="text-[15px] font-medium">Quer devolver ou trocar?</h2>
      <p className="text-[13px] leading-5 text-cacau">Você pode desistir da compra em até 7 dias depois de receber a bolsa e recebe de volta o valor total, com o frete. A troca de cor vale por 30 dias. <Link to="/trocas" className="underline underline-offset-2">Ver as regras</Link></p>
      {!aberto ? (
        <button onClick={() => setAberto(true)} className="btn btn-contorno w-full">Quero devolver ou trocar</button>
      ) : (
        <div className="flex flex-col gap-3 bg-linho rounded-[2px] p-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="text-[12px] font-medium text-cacau mb-1">O que você quer fazer?</legend>
            {([['arrependimento', 'Desistir da compra e receber o valor de volta'], ['troca', 'Trocar por outra cor']] as const).map(([v, t]) => (
              <label key={v} className={`flex items-center gap-3 p-3 rounded-[2px] border cursor-pointer text-[14px] ${tipo === v ? 'border-grafite bg-cru' : 'border-areia'}`}>
                <input type="radio" name="tipo" checked={tipo === v} onChange={() => setTipo(v)} className="accent-[var(--c-grafite)] size-5" />{t}
              </label>
            ))}
          </fieldset>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-cacau">{tipo === 'troca' ? 'Para qual cor? (opcional)' : 'Quer contar o motivo? (opcional)'}</span>
            <textarea value={mensagem} onChange={(e) => setMensagem(e.target.value.slice(0, 1000))} rows={3} className="w-full p-3 text-[14px] rounded-[2px] bg-cru border border-areia" />
          </label>
          {erro && <p role="alert" className="text-[13px] text-erro">{erro}</p>}
          <button onClick={enviar} disabled={estado === 'enviando'} className="btn btn-principal">{estado === 'enviando' ? 'Enviando…' : 'Enviar pedido'}</button>
          <button onClick={() => setAberto(false)} className="text-[12px] font-medium text-taupe underline underline-offset-4 self-center min-h-11">Cancelar</button>
        </div>
      )}
    </section>
  )
}
