import { useState } from 'react'
import { Link } from 'react-router'
import { CATALOGO } from '../data/catalogo'
import { CORES, DIAS_PRODUCAO, PRECO_BOLSA, DESCONTO_PIX, PARCELAS_SEM_JUROS, reais, slugCor, type Cor } from '../../shared/loja'
import Foto from '../components/Foto'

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

export default function Home() {
  const [cor, setCor] = useState<Cor>('Azul')
  const pix = PRECO_BOLSA - Math.round(PRECO_BOLSA * DESCONTO_PIX)

  return (
    <>
      <section className="bg-linho">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="rotulo">Feita à mão · sob encomenda</p>
            <h1 className="text-4xl md:text-5xl font-light leading-tight mt-3">Crochê feito à mão, para o dia a dia.</h1>
            <div className="flex flex-wrap gap-4 items-center mt-8">
              <Link to="/bolsa/azul" className="btn btn-principal">Ver as bolsas</Link>
              <a href="#cores" className="link">Escolher pela cor</a>
            </div>
            <ul className="grid grid-cols-3 gap-4 mt-10 text-cacau">
              <li><strong className="block text-2xl font-light text-grafite">{DIAS_PRODUCAO}</strong>dias úteis para a peça ficar pronta</li>
              <li><strong className="block text-2xl font-light text-grafite">10%</strong>de desconto no Pix</li>
              <li><strong className="block text-2xl font-light text-grafite">{PARCELAS_SEM_JUROS}x</strong>sem juros no cartão</li>
            </ul>
          </div>
          <Foto src="/fotos/hero.jpg" alt="As cinco cores da bolsa MELÔH lado a lado" className="aspect-[4/5]" />
        </div>
      </section>

      <section id="cores" className="mx-auto max-w-6xl px-5 py-16 grid md:grid-cols-2 gap-10">
        <Foto src={CATALOGO[cor].fotos[0]} alt={CATALOGO[cor].alt} className="aspect-[4/5]" />
        <div>
          <p className="rotulo">Uma bolsa, cinco cores</p>
          <h2 className="text-3xl font-light mt-2">Escolha a sua.</h2>
          <p className="mt-6 text-lg">MELÔH · {cor}</p>
          <p className="text-xl mt-1">{reais(PRECO_BOLSA)}</p>
          <p className="text-cacau">{PARCELAS_SEM_JUROS}x de {reais(Math.floor(PRECO_BOLSA / PARCELAS_SEM_JUROS))} sem juros ou {reais(pix)} no Pix</p>
          <div className="flex flex-wrap gap-2 mt-6" role="group" aria-label="Cores">
            {CORES.map((c) => (
              <button key={c} onClick={() => setCor(c)} aria-pressed={c === cor}
                className={`min-h-11 pl-2 pr-4 rounded-full flex items-center gap-2 border ${c === cor ? 'border-grafite border-[1.5px] font-medium' : 'border-areia'}`}>
                <span className="size-6 rounded-full border border-black/10" style={{ background: CATALOGO[c].amostra }} aria-hidden="true" />{c}
              </button>
            ))}
          </div>
          <p className="text-cacau mt-3">Cores da coleção atual. Cada bolsa é feita sob encomenda.</p>
          <Link to={`/bolsa/${slugCor(cor)}`} className="btn btn-principal mt-6">Ver a bolsa {cor.toLowerCase()}</Link>
        </div>
      </section>

      <section className="bg-linho">
        <div className="mx-auto max-w-6xl px-5 py-16 text-center">
          <p className="rotulo">Descubra a sua</p>
          <h2 className="text-3xl font-light mt-2">Qual bolsa combina com você?</h2>
          <p className="text-cacau mt-3">Responda 4 perguntas, sem pressa, e veja qual cor combina com o seu dia a dia.</p>
          <Link to="/quiz" className="btn btn-contorno mt-6">Começar o quiz</Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <p className="rotulo">Quem já tem</p>
        <h2 className="text-3xl font-light mt-2">O que dizem as clientes</h2>
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          {DEPOIMENTOS.map((d) => (
            <figure key={d.nome} className="bg-linho p-6">
              <blockquote>“{d.texto}”</blockquote>
              <figcaption className="text-cacau mt-4">{d.nome}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 grid md:grid-cols-2 gap-10 items-center">
        <Foto src="/fotos/atelie.jpg" alt="Mãos fazendo crochê com fio de malha" className="aspect-[4/3]" />
        <div>
          <p className="rotulo">Feito à mão</p>
          <p className="text-lg font-light mt-3">Cada bolsa é feita à mão, na Grande São Paulo, com fio de malha de 36 mm. Tudo é feito sob encomenda: a sua fica pronta em {DIAS_PRODUCAO} dias úteis.</p>
          <Link to="/sobre" className="link inline-block mt-4">Conhecer a história</Link>
        </div>
      </section>

      <section id="perguntas" className="mx-auto max-w-3xl px-5 py-16">
        <p className="rotulo">Dúvidas frequentes</p>
        <h2 className="text-3xl font-light mt-2">Antes de comprar.</h2>
        <div className="mt-6 border-t border-fio">
          {FAQ.map((f) => (
            <details key={f.p} className="border-b border-fio group">
              <summary className="min-h-14 py-4 flex justify-between items-center cursor-pointer list-none">
                {f.p}<span aria-hidden="true" className="text-lg group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="pb-5 text-cacau">{f.r}</p>
            </details>
          ))}
        </div>
        <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="btn btn-contorno mt-8">Tirar dúvida no Instagram</a>
      </section>
    </>
  )
}
