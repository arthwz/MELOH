/** Bloco de formulário do checkout: título 12 Medium taupe + conteúdo, separado por fio. */
export default function Secao({ titulo, descricao, children, className = '', id }: { titulo: string; descricao?: string; children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`scroll-mt-4 px-5 md:px-0 py-6 flex flex-col gap-4 border-b border-fio ${className}`}>
      <h2 className="text-[12px] font-medium uppercase tracking-[.16em] text-taupe">{titulo}</h2>
      {descricao && <p className="-mt-1 text-[13px] leading-5 text-cacau">{descricao}</p>}
      {children}
    </section>
  )
}
