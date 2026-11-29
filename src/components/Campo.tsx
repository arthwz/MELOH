import { useId, type InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> { rotulo: string; erro?: string; ajuda?: string }

export default function Campo({ rotulo, erro, ajuda, className = '', ...rest }: Props) {
  const id = useId()
  const desc = [erro && `${id}-erro`, ajuda && `${id}-ajuda`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-cacau mb-1">{rotulo}</label>
      <input id={id} aria-invalid={!!erro} aria-describedby={desc} {...rest}
        className={`w-full min-h-11 px-3 bg-cru border ${erro ? 'border-erro' : 'border-areia'} placeholder:text-[#756C61]`} />
      {ajuda && !erro && <p id={`${id}-ajuda`} className="text-xs text-cacau mt-1">{ajuda}</p>}
      {erro && <p id={`${id}-erro`} className="text-erro text-xs mt-1">{erro}</p>}
    </div>
  )
}
