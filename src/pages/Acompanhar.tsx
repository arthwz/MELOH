import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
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
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-light">Acompanhar pedido</h1>
      <p className="text-cacau mt-3">Use o número do pedido e o e-mail da compra. Eles estão no e-mail de confirmação.</p>
      <form onSubmit={buscar} className="flex flex-col gap-4 mt-8" noValidate>
        <Campo rotulo="Número do pedido" inputMode="numeric" placeholder="Ex.: 1005" value={numero} onChange={(e) => setNumero(e.target.value.replace(/\D/g, '').slice(0, 9))} />
        <Campo rotulo="E-mail da compra" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {erro && <p role="alert" className="text-erro">{erro}</p>}
        <button className="btn btn-principal" disabled={buscando || !numero || !email}>{buscando ? 'Buscando…' : 'Ver o pedido'}</button>
      </form>
      <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="link block text-center mt-8">Não encontrou? Fale no direct do Instagram</a>
    </div>
  )
}
