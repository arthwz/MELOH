import { useState } from 'react'

/** Imagem com fundo "argila" enquanto a foto não existe ou carrega. */
export default function Foto({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [falhou, setFalhou] = useState(false)
  return (
    <div className={`relative bg-argila overflow-hidden ${className}`}>
      {!falhou && <img src={src} alt={alt} loading="lazy" onError={() => setFalhou(true)} className="size-full object-cover" />}
      {falhou && <span className="sr-only">{alt}</span>}
    </div>
  )
}
