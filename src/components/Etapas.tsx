/** Etapas do checkout (Figma › Checkout › Etapas). */
export default function Etapas({ atual }: { atual: 1 | 2 | 3 }) {
  const nomes = ['Entrega', 'Pagamento', 'Confirmação']
  return (
    <ol className="grid grid-cols-3 gap-2 px-5 pt-5 pb-1 md:px-0 md:pt-0" aria-label="Etapas da compra">
      {nomes.map((n, i) => (
        <li key={n} className="flex flex-col gap-2" aria-current={i + 1 === atual ? 'step' : undefined}>
          <span className={`h-0.5 ${i + 1 <= atual ? 'bg-grafite' : 'bg-areia'}`} aria-hidden="true" />
          <span className={`text-[12px] ${i + 1 === atual ? 'font-medium' : ''} ${i + 1 <= atual ? '' : 'text-taupe'}`}>{i + 1} {n}{i + 1 < atual ? <span className="sr-only"> (concluída)</span> : null}</span>
        </li>
      ))}
    </ol>
  )
}
