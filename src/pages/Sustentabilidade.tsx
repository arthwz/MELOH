import { useEffect } from 'react'
import { Link } from 'react-router'
import Foto from '../components/Foto'
import { DIAS_PRODUCAO } from '../../shared/loja'

const FAZEMOS = [
  { t: 'Feita à mão, uma por vez', d: 'Cada bolsa é crochetada por Andrea Oliveira, na Grande São Paulo.' },
  { t: 'Só o que foi pedido', d: `A bolsa é feita sob encomenda, então não existe estoque parado esperando venda. É por isso que o prazo de produção é de ${DIAS_PRODUCAO} dias úteis.` },
  { t: 'Feita para durar', d: 'Fio de malha com tratamento antipilling, que reduz as bolinhas, forro em crepe e alça banhada.' },
  { t: 'Embalagem que fica', d: 'Chega com TAG e um saquinho de veludo reaproveitável, para você guardar a bolsa.' },
]
const CUIDADOS = [
  'Não molhe as partes de metal.',
  'Não use produtos abrasivos.',
  'Limpe com um pano macio levemente úmido, com água e sabão neutro.',
  'Seque à sombra.',
]

const Check = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0 mt-px text-taupe" stroke="currentColor" strokeWidth="1.2">
    <circle cx="9" cy="9" r="8" /><path d="M5.8 9.2l2.2 2.1 4.2-4.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Sustentabilidade() {
  useEffect(() => { document.title = 'Sustentabilidade — MELÔH' }, [])
  return (
    <div className="mx-auto max-w-[1440px] border-t border-fio md:border-0">
      {/* Abertura */}
      <section className="md:px-16 md:py-20 flex flex-col md:flex-row md:items-center md:gap-20">
        <div className="px-5 pt-8 pb-6 md:p-0 flex flex-col gap-3.5 flex-1">
          <p className="rotulo !text-taupe">Compromisso, sem exagero</p>
          <h1 className="text-[34px] leading-[42px] md:text-[40px] md:leading-[48px] font-extralight">Feita devagar, para durar.</h1>
          <p className="text-[14px] leading-[22px] md:text-[15px] md:leading-[24px] text-cacau">A MELÔH não é uma marca 100% sustentável, e não vamos dizer que é. Mas cada bolsa nasce de escolhas que pesam menos: feita à mão, sob encomenda e pensada para ser usada por muito tempo.</p>
        </div>
        <div className="px-5 pb-8 md:p-0 md:w-[600px] shrink-0">
          <Foto src="/fotos/instagram-4.jpg" alt="Detalhe do crochê azul, da corrente e da plaquinha MELÔH" className="h-[280px] md:h-[440px] rounded-[2px]" />
        </div>
      </section>

      <div className="grid md:grid-cols-2 md:gap-x-16 md:px-16 md:pb-24 border-t border-fio md:border-0">
        <div className="divide-y divide-fio">
          {/* O que fazemos hoje */}
          <section className="px-5 py-8 md:px-0 md:pt-0 flex flex-col gap-6 md:gap-5">
            <h2 className="rotulo !text-taupe">O que fazemos hoje</h2>
            <ol className="flex flex-col gap-6 md:gap-5">
              {FAZEMOS.map((f, i) => (
                <li key={f.t} className="flex gap-4">
                  <span aria-hidden="true" className="text-[22px] leading-[26px] font-extralight text-taupe w-[34px] shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-[16px] leading-[22px] font-medium">{f.t}</h3>
                    <p className="text-[13px] leading-[20px] text-cacau">{f.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          {/* Como cuidar */}
          <section id="cuidados" className="scroll-mt-4 px-5 py-8 md:px-0 flex flex-col gap-4">
            <p className="rotulo !text-taupe">Para a bolsa durar mais</p>
            <h2 className="text-[22px] leading-[28px] font-light -mt-1">Como cuidar</h2>
            <ul className="flex flex-col gap-3">
              {CUIDADOS.map((c) => <li key={c} className="flex gap-3 text-[13px] leading-[20px]"><Check />{c}</li>)}
            </ul>
          </section>
        </div>

        <div className="flex flex-col border-t border-fio md:border-0">
          {/* Sobre o fio */}
          <section className="bg-linho px-5 py-8 md:p-6 md:rounded-[2px] flex flex-col gap-3">
            <p className="rotulo !text-taupe">Sobre o fio</p>
            <h2 className="text-[22px] leading-[28px] font-light">De onde vem o fio de malha</h2>
            <p className="text-[13px] leading-[21px] text-cacau">O fio de malha é premium, de 36 mm, cortado de malha nova, sem emendas e com espessura uniforme, o que evita desperdício na hora de crochetar. A composição é 65% poliéster e 35% viscose, com tratamento antipilling, que reduz as bolinhas com o uso. Não é um fio reciclado, e preferimos dizer isso com clareza.</p>
          </section>
          {/* Fecho */}
          <div className="px-5 pt-8 pb-10 md:px-0 md:pt-6 flex flex-col gap-3.5 items-center border-t border-fio md:border-0">
            <Link to="/#cores" className="btn btn-principal w-full">Ver a bolsa MELÔH</Link>
            <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="text-[12px] font-medium text-taupe underline underline-offset-4">Dúvidas? Fale no direct do Instagram.</a>
          </div>
        </div>
      </div>
    </div>
  )
}
