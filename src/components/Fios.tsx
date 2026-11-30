/** Fios decorativos do bloco "Descubra a sua" (estáticos; a versão que reage ao toque fica no quiz). */
export default function Fios() {
  const linhas = Array.from({ length: 36 }, (_, i) => i)
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 360 340">
      {linhas.map((i) => {
        const x = 5 + i * 10
        const curva = Math.sin(i / 4) * 14
        return <path key={i} d={`M${x} -10 C ${x + curva} 110, ${x - curva} 230, ${x} 350`} stroke="var(--c-areia)" strokeOpacity=".55" strokeWidth=".8" fill="none" />
      })}
    </svg>
  )
}
