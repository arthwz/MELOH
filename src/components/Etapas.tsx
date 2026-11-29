export default function Etapas({ atual }: { atual: 1 | 2 | 3 }) {
  const nomes = ['Entrega', 'Revisão e pagamento', 'Pedido recebido']
  return (
    <ol className="flex gap-2 text-xs text-cacau mb-8" aria-label="Etapas da compra">
      {nomes.map((n, i) => (
        <li key={n} className="flex-1" aria-current={i + 1 === atual ? 'step' : undefined}>
          <span className={`block h-0.5 mb-2 ${i + 1 <= atual ? 'bg-grafite' : 'bg-areia'}`} />
          <span className={i + 1 === atual ? 'text-grafite font-medium' : ''}>{i + 1}. {n}</span>
        </li>
      ))}
    </ol>
  )
}
