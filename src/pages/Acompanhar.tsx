import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Campo from '../components/Campo'

export default function Acompanhar() {
  const nav = useNavigate()
  const [numero, setNumero] = useState('')
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [buscando, setBuscando] = useState(false)
  useEffect(() => { document.title = 'Acompanhar pedido — MELÔH' }, [])

  async function buscar(e: React.FormEvent) {
    e.preventDefault(); setErro(''); setBuscando(true)
    try {
      const r = await fetch('/api/acompanhar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ numero, email }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.erro || 'Não foi possível buscar agora.')
      nav(`/pedido/${d.id}`)
    } catch (err) { setErro((err as Error).message) } finally { setBuscando(false) }
  }

  return (
    <div className="border-t border-fio md:border-0 px-5 pt-8 pb-14 md:py-24 flex justify-center">
      <div className="w-full max-w-[480px] flex flex-col gap-7">
        <div className="flex flex-col gap-2">
          <p className="rotulo !text-taupe">Meu pedido</p>
          <h1 className="text-[28px] leading-[36px] md:text-[40px] md:leading-[48px] font-extralight">Acompanhar pedido</h1>
          <p className="text-[14px] leading-[22px] text-cacau">Use o número do pedido e o e-mail da compra. Os dois estão no e-mail de confirmação. Não é preciso criar conta.</p>
        </div>
        <form onSubmit={buscar} className="flex flex-col gap-4" noValidate>
          <Campo rotulo="Número do pedido" inputMode="numeric" placeholder="Ex.: 1005" value={numero} onChange={(e) => setNumero(e.target.value.replace(/\D/g, '').slice(0, 9))} />
          <Campo rotulo="E-mail da compra" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {erro && <p role="alert" className="text-[13px] text-erro">{erro}</p>}
          <button className="btn btn-principal mt-1" disabled={buscando || !numero || !email}>{buscando ? 'Buscando…' : 'Ver o pedido'}</button>
        </form>
        <div className="flex flex-col gap-3 border-t border-fio pt-6">
          <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="btn btn-contorno">Falar no direct do Instagram</a>
          <p className="text-[13px] text-cacau">Trocas e devoluções ficam disponíveis depois da entrega.</p>
          <Link to="/trocas" className="text-[13px] font-medium text-taupe underline underline-offset-4 w-fit">Ler a política de trocas e devoluções</Link>
        </div>
      </div>
    </div>
  )
}
