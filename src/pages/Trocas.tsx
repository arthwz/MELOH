import { useEffect } from 'react'
import { DIAS_PRODUCAO } from '../../shared/loja'

const DESISTENCIA = [
  'Você não precisa explicar o motivo.',
  'Devolvemos o valor total pago: bolsa, sacola de presente e frete de entrega.',
  'O frete para devolver a bolsa é por conta da MELÔH. Mandamos o código de postagem.',
]
const CONDICOES = [
  'A bolsa precisa estar em perfeito estado, sem sinais de uso.',
  'Devolva com a TAG e o saquinho de veludo.',
  'Envie em até 3 dias úteis depois de receber o código de troca.',
]
const PASSOS = [
  { t: 'Peça pelo site', d: 'Na página do seu pedido, toque em “Quero devolver ou trocar”. Se preferir, escreva para usemeloh@gmail.com ou chame no direct @usemeloh.' },
  { t: 'Receba o código', d: 'Respondemos em até 5 dias, normalmente no mesmo dia, com o código de postagem.' },
  { t: 'Envie a bolsa', d: 'Poste a bolsa nos Correios com o código. Não há custo para você.' },
  { t: 'Troca ou devolução do valor', d: 'Confirmamos o recebimento e concluímos o seu pedido.' },
]
const ESTORNO = [
  { t: 'Pix', d: 'O valor volta para a conta de onde saiu o Pix.' },
  { t: 'Cartão de crédito', d: 'Pedimos o estorno na hora. O crédito aparece na fatura conforme o prazo do seu banco.' },
  { t: 'Boleto', d: 'A MELÔH devolve o valor na conta que você informar.' },
]

function Bloco({ rotulo, titulo, children, className = '' }: { rotulo: string; titulo: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`px-5 py-8 md:px-0 flex flex-col gap-4 ${className}`}>
      <p className="rotulo !text-taupe">{rotulo}</p>
      <h2 className="text-[20px] leading-[26px] md:text-[22px] md:leading-[28px] font-light -mt-1">{titulo}</h2>
      {children}
    </section>
  )
}

const Check = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0 mt-px text-taupe" stroke="currentColor" strokeWidth="1.2">
    <circle cx="9" cy="9" r="8" /><path d="M5.8 9.2l2.2 2.1 4.2-4.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Trocas() {
  useEffect(() => { document.title = 'Trocas e devoluções — MELÔH' }, [])
  return (
    <div className="mx-auto max-w-[1440px] md:px-16 md:py-20 border-t border-fio md:border-0">
      {/* Introdução + prazos */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-0 md:gap-12">
        <div className="px-5 py-8 md:p-0 flex flex-col gap-3.5 md:max-w-[700px]">
          <p className="rotulo !text-taupe">Política</p>
          <h1 className="text-[30px] leading-[38px] md:text-[34px] md:leading-[42px] font-extralight">Trocas e devoluções</h1>
          <p className="text-[14px] leading-[22px] text-cacau">Cada bolsa MELÔH é feita à mão e sob encomenda. Aqui está o que você precisa saber para trocar ou devolver.</p>
        </div>
        <dl className="px-5 pb-8 md:p-0 grid grid-cols-2 gap-3 md:gap-3.5 md:w-[560px] shrink-0">
          {[{ r: 'Troca de cor', n: 30 }, { r: 'Desistência', n: 7 }].map((p) => (
            <div key={p.r} className="bg-linho border border-fio rounded-[2px] px-4 py-5 flex flex-col gap-1.5">
              <dt className="rotulo !text-taupe">{p.r}</dt>
              <dd className="flex flex-col gap-1.5">
                <span className="text-[48px] leading-[52px] font-extralight">{p.n}</span>
                <span className="text-[12px] leading-[16px] text-cacau">dias corridos desde o recebimento</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid md:grid-cols-2 md:gap-x-16 md:mt-20 border-t border-fio md:border-0">
        {/* Coluna esquerda */}
        <div className="divide-y divide-fio">
          <Bloco rotulo="Desistência · 7 dias" titulo="Mudou de ideia?" className="md:pt-0">
            <p className="text-[13px] leading-[20px] text-cacau">Você pode desistir da compra em até 7 dias corridos depois de receber a bolsa, como garante o Código de Defesa do Consumidor.</p>
            <ul className="flex flex-col gap-3">
              {DESISTENCIA.map((c) => <li key={c} className="flex gap-3 text-[13px] leading-[20px]"><Check />{c}</li>)}
            </ul>
          </Bloco>
          <Bloco rotulo="Troca · 30 dias" titulo="Para trocar de cor">
            <ul className="flex flex-col gap-3">
              {CONDICOES.map((c) => <li key={c} className="flex gap-3 text-[13px] leading-[20px]"><Check />{c}</li>)}
            </ul>
            <p className="text-[12px] leading-[18px] text-cacau">Essas condições valem para a troca. A desistência em 7 dias não tem condições.</p>
          </Bloco>
          <Bloco rotulo="Como pedir" titulo="Passo a passo">
            <ol className="flex flex-col gap-5">
              {PASSOS.map((p, i) => (
                <li key={p.t} className="flex gap-4">
                  <span aria-hidden="true" className="size-7 shrink-0 rounded-full border border-areia grid place-items-center text-[12px] font-medium">{i + 1}</span>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-[14px] leading-[18px] font-medium">{p.t}</h3>
                    <p className="text-[12px] leading-[18px] text-cacau">{p.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Bloco>
          <div className="px-5 py-8 md:px-0">
            <div className="bg-argila rounded-[2px] p-5 flex flex-col gap-1.5">
              <h2 className="text-[14px] font-medium">E o prazo de entrega?</h2>
              <p className="text-[12px] leading-[18px] text-cacau">É o prazo de produção ({DIAS_PRODUCAO} dias úteis) mais o tempo de envio, calculado pelo frete do seu CEP.</p>
            </div>
          </div>
        </div>

        {/* Coluna direita */}
        <div className="divide-y divide-fio border-t border-fio md:border-0">
          <Bloco rotulo="Troca" titulo="Como funciona a troca" className="md:pt-0">
            <ul className="flex flex-col gap-3">
              {['Você pode trocar por outra cor.', 'O frete da primeira troca é por conta da MELÔH.'].map((t) => (
                <li key={t} className="flex gap-3 text-[13px] leading-[20px]"><span aria-hidden="true" className="w-[18px] shrink-0 grid place-items-center"><span className="size-1 rounded-full bg-taupe" /></span>{t}</li>
              ))}
            </ul>
          </Bloco>
          <Bloco rotulo="Desistência" titulo="Como você recebe o valor de volta">
            <p className="text-[13px] leading-[20px] text-cacau">O valor volta integral, pela mesma forma de pagamento da compra, assim que a bolsa chegar.</p>
            <dl className="divide-y divide-fio">
              {ESTORNO.map((e) => (
                <div key={e.t} className="py-3.5 flex flex-col gap-1">
                  <dt className="text-[14px] font-medium">{e.t}</dt>
                  <dd className="text-[12px] leading-[18px] text-cacau">{e.d}</dd>
                </div>
              ))}
            </dl>

          </Bloco>
          <div className="bg-linho md:bg-transparent px-5 pt-6 pb-8 md:px-0 flex flex-col gap-3 items-center">
            <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="btn btn-principal w-full">Falar no Instagram</a>
            <p className="text-[12px] text-cacau text-center">Também pelo e-mail usemeloh@gmail.com. Respondemos em até 5 dias.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
