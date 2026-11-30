import { useNavigate } from 'react-router'

/** Cabeçalho simples do celular (voltar + título), usado na sacola e no checkout. */
export default function CabecalhoPagina({ titulo, voltarPara }: { titulo: string; voltarPara?: string }) {
  const nav = useNavigate()
  return (
    <div className="md:hidden h-14 px-4 grid grid-cols-[44px_1fr_44px] items-center border-b border-fio">
      <button onClick={() => (voltarPara ? nav(voltarPara) : window.history.length > 1 ? nav(-1) : nav('/'))} aria-label="Voltar" className="size-11 grid place-items-center">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <p className="text-center text-[13px] font-medium tracking-[.12em]" aria-hidden="true">{titulo}</p>
      <span />
    </div>
  )
}
