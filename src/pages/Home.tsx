import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { CATALOGO } from '../data/catalogo'
import { CORES, DIAS_PRODUCAO, PRECO_BOLSA, DESCONTO_PIX, PARCELAS_SEM_JUROS, reais, slugCor, type Cor } from '../../shared/loja'
import Foto from '../components/Foto'
import Fios from '../components/Fios'

const DEPOIMENTOS = [
  { nome: 'Sara Fernandes', texto: 'Estou apaixonada pela minha bolsa da MELÔH! A qualidade é impecável, o acabamento é perfeito e o design é sofisticado. Dá pra sentir o cuidado em cada detalhe, desde a embalagem até o cheirinho. É aquele tipo de peça que muda qualquer look.' },
  { nome: 'Patricia M. Silva', texto: 'É maravilhosa! Nos vídeos e nas fotos ela já é linda, mas ao vivo é perfeita! Eu amei! Achei super bem feita e diferente... chique e delicada!' },
  { nome: 'Emily Vasconcelos', texto: 'Comprei minha bolsa da MELÔH e me surpreendi! Chegou rápido, super bem embalada e exatamente como nas fotos. O material é ótimo, o design é moderno e combina com tudo. Dá pra ver que é um produto de qualidade premium. Já quero outra!' },
]

const FAQ = [
  { p: 'Quanto tempo leva para ficar pronta?', r: `A bolsa é feita sob encomenda e fica pronta em ${DIAS_PRODUCAO} dias úteis. A entrega soma o prazo do frete, calculado pelo seu CEP.` },
  { p: 'Como cuidar da bolsa?', r: 'Não molhar os metais nem usar produtos abrasivos. Limpar com pano macio, levemente umedecido com água e sabão neutro. Secar à sombra.' },
  { p: 'Como funciona a troca?', r: 'Troca em até 30 dias corridos do recebimento, por outra cor. O frete da primeira troca é por nossa conta. Devolução em até 7 dias corridos, com frete por conta da MELÔH e estorno pelo mesmo meio de pagamento. A peça deve estar sem sinais de uso, com a TAG e o saquinho de veludo.' },
]

const OCASIOES = [
  { nome: 'Dia a dia', foto: '/fotos/ocasiao-dia-a-dia.jpg', alt: 'Mulher usando a bolsa MELÔH no dia a dia' },
  { nome: 'Para sair', foto: '/fotos/ocasiao-sair.jpg', alt: 'Bolsa MELÔH em um look para sair à noite' },
  { nome: 'Para presentear', foto: '/fotos/ocasiao-presente.jpg', alt: 'Bolsas MELÔH lado a lado, prontas para presente' },
]

const DIA_A_DIA = [
  { cor: 'Cappuccino' as Cor, ferragem: 'Ferragem dourada', foto: '/fotos/dia-a-dia-1.jpg' },
  { cor: 'Off-white' as Cor, ferragem: 'Ferragem dourada', foto: '/fotos/dia-a-dia-2.jpg' },
]

export default function Home() {
  const [cor, setCor] = useState<Cor>('Azul')
  const [aberta, setAberta] = useState(0)
  const pix = PRECO_BOLSA - Math.round(PRECO_BOLSA * DESCONTO_PIX)
  useEffect(() => { document.title = 'MELÔH — bolsas de crochê feitas à mão' }, [])

  return (
    <>
      {/* Hero */}
      <section className="relative h-[600px] md:h-[760px] overflow-hidden bg-argila">
        <picture>
          <source media="(min-width: 768px)" srcSet="/fotos/hero-desktop.jpg" />
          <img src="/fotos/hero.jpg" alt="Mãos segurando as alças de cinco bolsas MELÔH de crochê, uma de cada cor" className="absolute inset-0 size-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />
        </picture>
        <div className="absolute inset-x-0 bottom-0 h-[380px] md:h-full bg-gradient-to-t from-black/75 via-black/35 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-6 bottom-8 md:inset-x-0 md:bottom-[66px] flex flex-col gap-3.5 md:gap-[18px] md:items-center md:text-center text-[#FBF8F3]">
          <p className="text-[12px] leading-[15px] font-medium tracking-[.24em] md:tracking-[.16em] text-[#F7F3EE]">FEITA À MÃO · SOB ENCOMENDA</p>
          <h1 className="text-[32px] leading-[40px] md:text-[52px] md:leading-[60px] font-light tracking-[-.01em]">Crochê feito à mão,<br className="md:hidden" /> para o dia a dia.</h1>
          <div className="flex items-center gap-5 md:gap-7 md:pt-3">
            <Link to="/bolsa/azul" className="btn btn-inverso md:px-10 md:py-[18px]">Ver as bolsas</Link>
            <a href="#cores" className="text-[12px] md:text-[13px] font-medium underline underline-offset-4">Escolher pela cor</a>
          </div>
        </div>
      </section>

      {/* Números */}
      <section aria-label="Destaques" className="md:border-b md:border-fio">
        <ul className="mx-auto max-w-[1440px] grid grid-cols-3 md:px-16 md:py-14">
          {[
            [String(DIAS_PRODUCAO), 'dias úteis para a peça ficar pronta'],
            ['10%', 'de desconto no Pix'],
            [`${PARCELAS_SEM_JUROS}x`, 'sem juros no cartão'],
          ].map(([n, t], i) => (
            <li key={t} className={`flex flex-col gap-1.5 px-3.5 py-[26px] md:p-0 md:items-center md:text-center ${i === 0 ? 'pl-6 md:pl-0' : ''} ${i < 2 ? 'border-r border-fio' : ''}`}>
              <strong className="text-[44px] leading-[48px] md:text-[64px] md:leading-[72px] font-extralight tracking-[-.02em] md:tracking-normal">{n}</strong>
              <span className="text-[12px] leading-[16px] md:text-[13px] text-cacau">{t}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Uma bolsa, cinco cores */}
      <section id="cores" className="bg-linho md:bg-cru scroll-mt-4">
        <div className="mx-auto max-w-[1440px] px-6 py-11 md:px-16 md:py-24 flex flex-col md:flex-row gap-[18px] md:gap-20 md:items-center">
          <div className="md:order-2 md:w-[592px] flex flex-col gap-[18px] md:gap-6">
            <p className="rotulo">Uma bolsa, cinco cores</p>
            <h2 className="titulo md:!text-[48px] md:!leading-[56px]">Escolha a sua.</h2>
            <hr className="hidden md:block border-fio" />
            <Foto src={CATALOGO[cor].fotos[0]} alt={CATALOGO[cor].alt} className="md:hidden h-[400px]" />
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-1 md:gap-1.5">
                <p className="text-[15px] md:text-[18px] font-medium">MELÔH · {cor}</p>
                <p className="text-[12px] leading-[18px] md:text-[13px] md:leading-[20px] text-cacau">{PARCELAS_SEM_JUROS}x de {reais(Math.floor(PRECO_BOLSA / PARCELAS_SEM_JUROS))} sem juros<br />ou {reais(pix)} no Pix</p>
              </div>
              <p className="text-[18px] md:text-[26px] font-light">{reais(PRECO_BOLSA).replace(',00', '')}</p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Cores">
              {CORES.map((c) => (
                <button key={c} onClick={() => setCor(c)} aria-pressed={c === cor} className="chip">
                  <span className="amostra" style={{ background: CATALOGO[c].amostra }} aria-hidden="true" />{c}
                </button>
              ))}
            </div>
            <p className="text-[12px] leading-[16px] text-cacau">Cores da coleção atual. Cada bolsa é feita sob encomenda.</p>
            <Link to={`/bolsa/${slugCor(cor)}`} className="btn btn-principal w-full">Ver a bolsa {cor.toLowerCase()}</Link>
          </div>
          <Foto src={CATALOGO[cor].fotos[0]} alt={CATALOGO[cor].alt} className="hidden md:block md:order-1 w-[640px] h-[680px] shrink-0" />
        </div>
      </section>

      {/* Descubra a sua */}
      <section className="relative bg-linho overflow-hidden">
        <Fios />
        <div className="relative mx-auto max-w-[1440px] px-7 py-14 md:px-16 md:py-[88px] flex flex-col md:flex-row md:items-end md:justify-between gap-4 md:gap-16">
          <div className="flex flex-col gap-4 md:gap-[18px] md:max-w-[680px]">
            <p className="rotulo !text-taupe !tracking-[.16em] md:!tracking-[.14em]">Descubra a sua</p>
            <h2 className="text-[28px] leading-[36px] md:text-[44px] md:leading-[52px] font-extralight tracking-[-.005em] md:tracking-[-.01em]">Qual bolsa combina com você?</h2>
            <p className="text-[14px] leading-[22px] md:text-[15px] md:leading-[24px] text-cacau">Responda 4 perguntas, sem pressa, e veja qual cor combina com o seu dia a dia.</p>
          </div>
          <Link to="/quiz" className="btn btn-contorno mt-1.5 md:mt-0 md:w-[280px] bg-linho">Começar o quiz</Link>
        </div>
      </section>

      {/* Ocasião */}
      <section className="mx-auto max-w-[1440px] px-6 py-11 md:px-16 md:py-24 flex flex-col gap-[18px] md:gap-10">
        <div className="flex flex-col gap-[18px] md:gap-3">
          <p className="rotulo">Para cada ocasião</p>
          <h2 className="titulo">Do café ao jantar.</h2>
        </div>
        <ul className="grid grid-cols-2 md:grid-cols-3 gap-2.5 md:gap-6">
          {OCASIOES.map((o, i) => (
            <li key={o.nome} className={i === 0 ? 'row-span-2 md:row-span-1' : ''}>
              <figure className="flex flex-col gap-2 md:gap-3.5 h-full">
                <Foto src={o.foto} alt={o.alt} className={`${i === 0 ? 'h-[330px]' : 'h-[145px]'} md:h-[520px]`} />
                <figcaption className="text-[13px] md:text-[15px] font-medium">{o.nome}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      {/* A bolsa no dia a dia */}
      <section className="bg-linho">
        <div className="mx-auto max-w-[1440px] pl-6 py-11 md:px-16 md:py-24 flex flex-col gap-[18px] md:gap-10">
          <div className="flex flex-col gap-3 pr-6">
            <p className="rotulo">A bolsa no dia a dia</p>
            <h2 className="titulo">Nas mãos delas.</h2>
          </div>
          <ul className="flex md:grid md:grid-cols-2 gap-3 md:gap-6 overflow-x-auto snap-x pr-6 md:pr-0" aria-label="Fotos de clientes">
            {DIA_A_DIA.map((d) => (
              <li key={d.cor} className="snap-start shrink-0 w-[250px] md:w-auto bg-cru flex flex-col md:flex-row md:items-center gap-2.5 md:gap-7 md:pr-7">
                <Foto src={d.foto} alt={`Cliente usando a bolsa MELÔH ${d.cor}`} className="h-[360px] md:h-[350px] md:w-[280px] shrink-0" />
                <div className="flex flex-col gap-2.5 md:gap-3.5 pb-1">
                  <Link to={`/bolsa/${slugCor(d.cor)}`} className="text-[14px] leading-[21px] md:text-[18px] md:leading-[28px] font-light md:text-cacau hover:underline">MELÔH {d.cor}</Link>
                  <p className="text-[12px] leading-[15px] font-medium tracking-[.06em] md:tracking-[.08em] text-cacau md:text-taupe">{d.ferragem}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="mx-auto max-w-[1440px] px-5 py-12 md:px-16 md:py-24 flex flex-col gap-5 md:gap-9">
        <div className="flex flex-col gap-5 md:gap-4">
          <p className="rotulo !text-taupe !tracking-[.14em]">Quem já tem</p>
          <h2 className="text-[28px] leading-[36px] md:text-[44px] md:leading-[52px] font-light tracking-[-.005em]">O que dizem as clientes</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4 md:gap-6 items-start">
          {DEPOIMENTOS.map((d) => (
            <figure key={d.nome} className="bg-linho rounded-[2px] p-6 flex flex-col gap-4">
              <span aria-hidden="true" className="text-[40px] leading-[28px] font-extralight text-taupe">“</span>
              <blockquote className="text-[15px] leading-[24px]">{d.texto}</blockquote>
              <figcaption className="text-[13px] font-medium text-cacau">{d.nome}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Sobre a marca */}
      <section className="mx-auto max-w-[1440px] px-6 py-11 md:px-16 md:py-24 flex flex-col md:flex-row md:items-center gap-5 md:gap-20">
        <Foto src="/fotos/atelie.jpg" alt="Mãos fazendo crochê com fio de malha" className="h-[380px] md:h-[640px] md:w-[600px] shrink-0 md:order-2" />
        <div className="flex flex-col gap-5 md:max-w-[632px]">
          <p className="rotulo">Feito à mão por</p>
          <h2 className="titulo md:!text-[48px] md:!leading-[56px]">Andrea Oliveira</h2>
          <p className="text-[14px] leading-[22px] md:text-[15px] md:leading-[24px] text-cacau">Cada bolsa é feita à mão, na Grande São Paulo, com fio de malha de 36 mm. Tudo é feito sob encomenda: a sua fica pronta em {DIAS_PRODUCAO} dias úteis.</p>
          <Link to="/sobre" className="text-[13px] md:text-[14px] font-medium md:text-taupe underline underline-offset-4 w-fit">Conhecer a história</Link>
        </div>
      </section>

      {/* Instagram */}
      <section className="bg-linho">
        <div className="mx-auto max-w-[1440px] px-6 py-10 md:px-16 md:py-[88px] flex flex-col gap-4 md:gap-9 md:items-center">
          <div className="flex flex-col gap-4 md:gap-2.5 md:items-center">
            <p className="rotulo">No Instagram</p>
            <h2 className="titulo font-extralight md:!text-[44px]">@usemeloh</h2>
          </div>
          <ul className="grid grid-cols-4 gap-2 md:gap-6 w-full" aria-label="Posts recentes do Instagram">
            {[1, 2, 3, 4].map((n) => (
              <li key={n}><Foto src={`/fotos/instagram-${n}.jpg`} alt={`Post ${n} do Instagram da MELÔH`} className="aspect-square" /></li>
            ))}
          </ul>
          <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="btn btn-contorno w-full md:w-[300px]">Seguir no Instagram</a>
        </div>
      </section>

      {/* Dúvidas frequentes */}
      <section id="perguntas" className="mx-auto max-w-[1440px] px-6 py-11 md:px-16 md:py-24 flex flex-col md:flex-row gap-1.5 md:gap-20 scroll-mt-4">
        <div className="flex flex-col gap-[18px] md:gap-4 md:w-[440px] shrink-0">
          <p className="rotulo">Dúvidas frequentes</p>
          <h2 className="titulo">Antes de comprar.</h2>
          <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="hidden md:inline-flex btn btn-contorno w-[320px] mt-2">Tirar dúvida no Instagram</a>
        </div>
        <div className="flex-1 pt-3 md:pt-0 md:border-t md:border-fio">
          {FAQ.map((f, i) => {
            const aberto = aberta === i
            return (
              <div key={f.p} className="border-b border-fio">
                <h3>
                  <button className="w-full min-h-11 py-[18px] md:py-6 flex justify-between items-start gap-3 text-left" aria-expanded={aberto} aria-controls={`faq-${i}`} onClick={() => setAberta(aberto ? -1 : i)}>
                    <span className="text-[15px] leading-[22px] md:text-[17px] font-medium">{f.p}</span>
                    <span aria-hidden="true" className="text-[18px] md:text-[20px] leading-[22px] font-light">{aberto ? '–' : '+'}</span>
                  </button>
                </h3>
                <p id={`faq-${i}`} hidden={!aberto} className="pb-[18px] md:pb-6 -mt-2 text-[13px] leading-[20px] md:text-[14px] md:leading-[22px] text-cacau">{f.r}</p>
              </div>
            )
          })}
          <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="md:hidden btn btn-contorno w-full mt-6">Tirar dúvida no Instagram</a>
        </div>
      </section>
    </>
  )
}
