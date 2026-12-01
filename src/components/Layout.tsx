import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useSacola } from '../state/sacola'
import { useTema, type Tema } from '../state/tema'

const NAV = [
  { to: '/bolsa/azul', label: 'Bolsas' },
  { to: '/sobre', label: 'Sobre' },
  { to: '/#perguntas', label: 'Perguntas frequentes' },
]

const Icone = ({ d, tamanho = 22 }: { d: React.ReactNode; tamanho?: number }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">{d}</svg>
)
const IcMenu = <><path d="M4 7h16M4 12h16M4 17h16" /></>
const IcBusca = <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>
const IcSacola = <><path d="M5.5 8h13l-1 12.5h-11L5.5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>
const IcFechar = <><path d="M6 6l12 12M18 6 6 18" /></>

function BotaoSacola() {
  const { quantidade } = useSacola()
  return (
    <Link to="/sacola" className="size-11 grid place-items-center relative" aria-label={`Sacola, ${quantidade} ${quantidade === 1 ? 'item' : 'itens'}`}>
      <Icone d={IcSacola} />
      {quantidade > 0 && <span className="absolute top-1.5 right-1 bg-grafite text-cru text-[11px] leading-none rounded-full min-w-4 h-4 grid place-items-center px-1">{quantidade}</span>}
    </Link>
  )
}

function SeletorTema() {
  const [tema, setTema] = useTema()
  const opcoes: [Tema, string][] = [['claro', 'Claro'], ['escuro', 'Escuro'], ['automatico', 'Automático']]
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="text-[12px] font-medium uppercase tracking-[.14em] text-rodape-rotulo mb-2.5">Tema</legend>
      <div className="inline-flex w-fit p-1 rounded-[26px] border border-[#5A4E44]" role="radiogroup" aria-label="Tema do site">
        {opcoes.map(([v, r]) => (
          <button key={v} role="radio" aria-checked={tema === v} onClick={() => setTema(v)}
            className={`min-h-10 px-[18px] rounded-[22px] text-[13px] ${tema === v ? 'bg-[#F2ECE4] text-[#161412] font-medium' : 'text-[#F2ECE4]'}`}>{r}</button>
        ))}
      </div>
      <p className="text-[12px] text-[#B8AEA2]">Automático segue a configuração do seu celular ou computador.</p>
    </fieldset>
  )
}

export default function Layout() {
  const [menu, setMenu] = useState(false)
  const { pathname, hash } = useLocation()
  // No celular, a página do produto é imersiva (galeria no topo), como no Figma
  const imersiva = pathname.startsWith('/bolsa/') || pathname === '/sacola' || pathname.startsWith('/checkout') || pathname.startsWith('/pedido/') || pathname === '/pagamento-nao-concluido' || pathname === '/busca'
  // O quiz ocupa a tela toda, sem faixa, cabeçalho e rodapé (Figma › Experiência)
  const telaCheia = pathname === '/quiz'
  useEffect(() => { setMenu(false); if (!hash) window.scrollTo(0, 0); else document.getElementById(hash.slice(1))?.scrollIntoView() }, [pathname, hash])

  return (
    <div className="min-h-dvh flex flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 bg-cru px-3 py-2 z-50">Pular para o conteúdo</a>
      <p className={`${telaCheia ? 'hidden ' : imersiva ? 'hidden md:block ' : ''}bg-[#1A1A1A] text-areia md:text-[#FBF8F3] text-center text-[12px] leading-[15px] tracking-[.04em] py-[9px] px-4`}>Frete grátis em compras acima de R$ 700</p>

      <header className={`${telaCheia ? 'hidden ' : imersiva ? 'hidden md:block ' : ''}md:border-b md:border-fio`}>
        <div className="mx-auto max-w-[1440px] h-[60px] md:h-[78px] px-2.5 md:px-16 grid grid-cols-[1fr_auto_1fr] items-center">
          <nav aria-label="Principal" className="hidden md:flex gap-8">
            {NAV.map((n) => <NavLink key={n.label} to={n.to} className="text-[13px] font-medium tracking-[.02em] hover:text-taupe">{n.label}</NavLink>)}
          </nav>
          <button className="md:hidden size-11 grid place-items-center" aria-label={menu ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <Icone d={menu ? IcFechar : IcMenu} />
          </button>
          <Link to="/" className="text-[22px] md:text-[28px] font-extralight tracking-[.28em] md:tracking-[.08em] pl-[.28em] md:pl-0" aria-label="MELÔH, página inicial">MELÔH</Link>
          <div className="flex justify-end md:gap-2">
            <Link to="/busca" className="size-11 grid place-items-center" aria-label="Buscar"><Icone d={IcBusca} /></Link>
            <BotaoSacola />
          </div>
        </div>
        {menu && (
          <nav aria-label="Menu" className="md:hidden border-t border-fio px-6 py-4 flex flex-col">
            {[...NAV, { to: '/quiz', label: 'Descubra a sua' }, { to: '/acompanhar', label: 'Acompanhar pedido' }, { to: '/trocas', label: 'Trocas e devoluções' }].map((n) => (
              <Link key={n.label} to={n.to} className="py-3.5 text-[17px] font-light border-b border-fio last:border-0">{n.label}</Link>
            ))}
          </nav>
        )}
      </header>

      <main id="conteudo" className="flex-1"><Outlet /></main>

      <footer className={`${telaCheia ? 'hidden ' : imersiva ? 'hidden md:block ' : ''}bg-rodape text-rodape-texto`}>
        <div className="mx-auto max-w-[1440px] px-6 md:px-16 pt-12 md:pt-16 pb-0 md:pb-12 flex flex-col gap-7 md:gap-10">
          <p className="text-[15px] md:text-[22px] leading-[22px] md:leading-[28px] font-light">Uma bolsa de cada vez.</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-0">
            <nav aria-label="Rodapé" className="flex flex-col gap-2.5 text-[13px] text-rodape-suave">
              <Link to="/sobre">Sobre</Link><Link to="/bolsa/azul">Bolsas</Link><Link to="/#perguntas">Perguntas frequentes</Link>
            </nav>
            <nav aria-label="Ajuda" className="flex flex-col gap-2.5 text-[13px] text-rodape-suave">
              <Link to="/termos">Pagamento</Link><Link to="/trocas">Trocas e devoluções</Link><Link to="/privacidade">Privacidade</Link><Link to="/sustentabilidade">Sustentabilidade</Link><Link to="/acompanhar">Acompanhar pedido</Link>
            </nav>
            <address className="not-italic col-span-2 md:col-span-1 flex flex-col gap-1.5 text-[13px] leading-[21px]">
              <span className="text-[12px] font-medium uppercase tracking-[.24em] md:tracking-[.14em] text-rodape-rotulo">Contato</span>
              <span><a href="mailto:usemeloh@gmail.com" className="underline-offset-2 hover:underline">usemeloh@gmail.com</a> · <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="hover:underline">direct do Instagram @usemeloh</a></span>
              <span>Andrea Oliveira dos Santos · CNPJ 64.985.465/0001-21</span>
              <span>Rua Ronaldo Jesus Lentisco, 18 · Taboão da Serra, SP · CEP 06786-320</span>
              <span className="text-[12px] text-[#B8AEA2]">Endereço administrativo e fiscal. Operação exclusivamente online, sem atendimento presencial.</span>
            </address>
          </div>
          <SeletorTema />
          <p aria-hidden="true" className="text-[84px] md:text-[150px] leading-[92px] md:leading-[160px] font-extralight tracking-[.04em] text-white/10 select-none overflow-hidden whitespace-nowrap">MELÔH</p>
        </div>
      </footer>
    </div>
  )
}
