import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { useSacola } from '../state/sacola'
import { FRETE_GRATIS_ACIMA, reais } from '../../shared/loja'

const NAV = [
  { to: '/bolsa/azul', label: 'Bolsas' },
  { to: '/sobre', label: 'Sobre' },
  { to: '/#perguntas', label: 'Perguntas frequentes' },
]

function IconeSacola() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  )
}
function IconeBusca() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" />
    </svg>
  )
}

export default function Layout() {
  const { quantidade } = useSacola()
  const [menu, setMenu] = useState(false)

  return (
    <div className="min-h-dvh flex flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 bg-cru px-3 py-2 z-50">Pular para o conteúdo</a>
      <p className="bg-grafite text-cru text-center text-xs py-2">Frete grátis em compras acima de {reais(FRETE_GRATIS_ACIMA).replace(',00', '')}</p>

      <header className="border-b border-fio">
        <div className="mx-auto max-w-6xl px-5 h-16 grid grid-cols-[1fr_auto_1fr] items-center">
          <nav aria-label="Principal" className="hidden md:flex gap-6">
            {NAV.map((n) => <NavLink key={n.label} to={n.to} className="hover:text-taupe">{n.label}</NavLink>)}
          </nav>
          <button className="md:hidden size-11 -ml-3 grid place-items-center" aria-label="Abrir menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <Link to="/" className="text-2xl font-extralight tracking-[0.1em]" aria-label="MELÔH, página inicial">MELÔH</Link>
          <div className="flex justify-end">
            <Link to="/busca" className="size-11 grid place-items-center" aria-label="Buscar"><IconeBusca /></Link>
            <Link to="/sacola" className="size-11 grid place-items-center relative" aria-label={`Sacola, ${quantidade} ${quantidade === 1 ? 'item' : 'itens'}`}>
              <IconeSacola />
              {quantidade > 0 && <span className="absolute top-1.5 right-1 bg-grafite text-cru text-[11px] leading-none rounded-full min-w-4 h-4 grid place-items-center px-1">{quantidade}</span>}
            </Link>
          </div>
        </div>
        {menu && (
          <nav aria-label="Menu" className="md:hidden border-t border-fio px-5 py-4 flex flex-col gap-1">
            {[...NAV, { to: '/quiz', label: 'Descubra a sua' }, { to: '/acompanhar', label: 'Acompanhar pedido' }, { to: '/trocas', label: 'Trocas e devoluções' }].map((n) => (
              <Link key={n.label} to={n.to} onClick={() => setMenu(false)} className="py-3 text-base">{n.label}</Link>
            ))}
          </nav>
        )}
      </header>

      <main id="conteudo" className="flex-1"><Outlet /></main>

      <footer className="bg-grafite text-cru mt-20">
        <div className="mx-auto max-w-6xl px-5 py-14 grid gap-10 md:grid-cols-3">
          <div>
            <p className="text-lg font-light">Uma bolsa de cada vez.</p>
            <nav aria-label="Rodapé" className="mt-6 flex flex-col gap-2 text-sm">
              <Link to="/sobre">Sobre</Link><Link to="/bolsa/azul">Bolsas</Link><Link to="/#perguntas">Perguntas frequentes</Link>
            </nav>
          </div>
          <nav aria-label="Ajuda" className="flex flex-col gap-2 text-sm">
            <Link to="/termos">Pagamento e termos</Link><Link to="/trocas">Trocas e devoluções</Link><Link to="/privacidade">Privacidade</Link><Link to="/acompanhar">Acompanhar pedido</Link>
          </nav>
          <address className="not-italic text-sm text-cru/80 flex flex-col gap-1">
            <span className="rotulo !text-cru/70">Contato</span>
            <a href="mailto:usemeloh@gmail.com">usemeloh@gmail.com</a>
            <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer">Direct do Instagram @usemeloh</a>
            <span className="mt-3">Andrea Oliveira dos Santos · CNPJ 64.985.465/0001-21</span>
            <span>Rua Ronaldo Jesus Lentisco, 18 · Taboão da Serra, SP · CEP 06786-320</span>
            <span className="text-xs">Endereço administrativo e fiscal. Operação exclusivamente online, sem atendimento presencial.</span>
          </address>
        </div>
      </footer>
    </div>
  )
}
