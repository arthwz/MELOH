import { useEffect } from 'react'

export type Linha = { r: string; t: string }
export type SecaoPolitica = { titulo: string; texto?: React.ReactNode; linhas?: Linha[]; extra?: React.ReactNode }

const Duvidas = () => (
  <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="text-[13px] font-medium text-taupe underline underline-offset-4">
    Dúvidas? Fale no direct do Instagram @usemeloh.
  </a>
)

/** Layout comum de Privacidade e Termos: título à esquerda (fixo no desktop) e seções numeradas. */
export default function PaginaPolitica({ rotulo, titulo, intro, atualizacao, secoes }: {
  rotulo: string; titulo: string; intro: string; atualizacao: string; secoes: SecaoPolitica[]
}) {
  useEffect(() => { document.title = `${titulo} — MELÔH` }, [titulo])
  return (
    <div className="mx-auto max-w-[1440px] md:px-16 md:py-20 border-t border-fio md:border-0 md:flex md:gap-24 md:items-start">
      <div className="px-5 pt-8 pb-7 md:p-0 md:w-[400px] shrink-0 md:sticky md:top-8 flex flex-col gap-3">
        <p className="rotulo !text-taupe">{rotulo}</p>
        <h1 className="text-[30px] leading-[38px] md:text-[44px] md:leading-[52px] font-extralight">{titulo}</h1>
        <p className="text-[15px] leading-[24px] text-cacau">{intro}</p>
        <p className="text-[12px] text-cacau">Última atualização: {atualizacao}.</p>
        <div className="hidden md:block mt-2"><Duvidas /></div>
      </div>
      <ol className="flex-1 border-t border-fio">
        {secoes.map((s, i) => (
          <li key={s.titulo} className="border-b border-fio px-5 py-6 md:px-0 md:py-7 flex flex-col gap-2.5">
            <h2 className="flex gap-3.5 items-baseline">
              <span aria-hidden="true" className="text-[12px] font-medium text-taupe w-6 shrink-0">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-[17px] leading-[24px] md:text-[18px] font-medium">{s.titulo}</span>
            </h2>
            <div className="pl-[38px] flex flex-col gap-2.5 text-[13px] leading-[20px] md:text-[14px] md:leading-[22px] text-cacau">
              {s.texto && <p>{s.texto}</p>}
              {s.linhas && (
                <dl className="flex flex-col gap-2">
                  {s.linhas.map((l) => (
                    <div key={l.r} className="flex gap-3">
                      <dt className="w-[110px] md:w-[150px] shrink-0 font-medium text-grafite">{l.r}</dt>
                      <dd>{l.t}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {s.extra}
            </div>
          </li>
        ))}
      </ol>
      <div className="md:hidden px-5 pt-6 pb-10"><Duvidas /></div>
    </div>
  )
}
