import { useEffect } from 'react'
import { Link } from 'react-router'
import { Fio404 } from '../components/Ilustracoes'

const LINKS = [
  { to: '/bolsa/azul', t: 'Bolsas' },
  { to: '/#perguntas', t: 'Perguntas frequentes' },
  { to: '/acompanhar', t: 'Acompanhar pedido' },
  { to: '/trocas', t: 'Trocas e devoluções' },
]

export default function NaoEncontrada() {
  useEffect(() => { document.title = 'Página não encontrada — MELÔH' }, [])
  return (
    <div className="border-t border-fio md:border-0 px-6 pt-16 pb-14 md:py-28 flex justify-center">
      <div className="w-full max-w-[520px] flex flex-col gap-[18px] md:items-center md:text-center">
        <Fio404 />
        <h1 className="text-[28px] leading-[36px] md:text-[40px] md:leading-[48px] font-extralight">Esta página se perdeu no caminho</h1>
        <p className="text-[15px] leading-[24px] text-cacau">O link pode ter mudado ou a página saiu do ar. Nada que você escolheu se perdeu.</p>
        <div className="pt-2 w-full md:w-auto"><Link to="/" className="btn btn-principal w-full md:w-[320px]">Voltar para o início</Link></div>
        <nav aria-labelledby="atalhos" className="pt-4 flex flex-col gap-2.5 md:items-center">
          <h2 id="atalhos" className="rotulo !text-taupe">Ou vá direto para</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 md:justify-center">
            {LINKS.map((l) => <li key={l.t}><Link to={l.to} className="text-[14px] font-medium text-taupe underline underline-offset-4">{l.t}</Link></li>)}
          </ul>
        </nav>
        <p className="text-[12px] text-cacau">Erro 404</p>
      </div>
    </div>
  )
}
