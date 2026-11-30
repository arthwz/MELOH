import { useId, type InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> { rotulo: string; erro?: string; ajuda?: string }

/** Campo de formulário (Figma › Checkout › Campo): rótulo 12 Medium, entrada 48 px. */
export default function Campo({ rotulo, erro, ajuda, className = '', ...rest }: Props) {
  const id = useId()
  const desc = [erro && `${id}-erro`, ajuda && `${id}-ajuda`].filter(Boolean).join(' ') || undefined
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[12px] font-medium text-cacau">{rotulo}</label>
      <input id={id} aria-invalid={!!erro} aria-describedby={desc} {...rest}
        className={`w-full min-h-12 px-3.5 text-[14px] rounded-[2px] bg-cru border ${erro ? 'border-erro border-[1.5px]' : 'border-areia'} placeholder:text-[#756C61]`} />
      {ajuda && <p id={`${id}-ajuda`} className="text-[12px] leading-4 text-cacau">{ajuda}</p>}
      {erro && <p id={`${id}-erro`} className="text-[12px] leading-4 text-erro flex gap-1.5"><span aria-hidden="true">!</span>{erro}</p>}
    </div>
  )
}
