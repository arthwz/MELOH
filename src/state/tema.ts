import { useEffect, useState } from 'react'

export type Tema = 'claro' | 'escuro' | 'automatico'

function aplicar(t: Tema) {
  const escuro = t === 'escuro' || (t === 'automatico' && matchMedia('(prefers-color-scheme: dark)').matches)
  if (escuro) document.documentElement.dataset.tema = 'escuro'
  else delete document.documentElement.dataset.tema
}

export function useTema() {
  const [tema, setTema] = useState<Tema>(() => { try { return (localStorage.getItem('meloh:tema') as Tema) || 'automatico' } catch { return 'automatico' } })
  useEffect(() => {
    aplicar(tema)
    try { localStorage.setItem('meloh:tema', tema) } catch { /* modo privado */ }
    if (tema !== 'automatico') return
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const ouvir = () => aplicar('automatico')
    mq.addEventListener('change', ouvir)
    return () => mq.removeEventListener('change', ouvir)
  }, [tema])
  return [tema, setTema] as const
}
