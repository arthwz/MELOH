import { useEffect } from 'react'
import { Link } from 'react-router'

export default function PagamentoNaoConcluido() {
  useEffect(() => { document.title = 'Pagamento não concluído — MELÔH' }, [])
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-light">O pagamento não foi concluído</h1>
      <p className="text-cacau mt-3">Nenhum valor foi cobrado. Sua sacola continua salva.</p>
      <h2 className="rotulo mt-8">O que pode ter acontecido</h2>
      <ul className="list-disc pl-5 mt-3 text-cacau flex flex-col gap-1">
        <li>O cartão foi recusado pelo banco ou não tinha limite.</li>
        <li>Algum dado do cartão foi digitado diferente.</li>
        <li>O tempo para pagar acabou ou a página foi fechada.</li>
      </ul>
      <div className="flex flex-col gap-3 mt-8">
        <Link to="/checkout/revisao" className="btn btn-principal">Tentar pagar de novo</Link>
        <Link to="/checkout/revisao" className="btn btn-contorno">Escolher outra forma de pagamento</Link>
        <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="link text-center mt-2">Precisa de ajuda? Fale no Instagram</a>
      </div>
    </div>
  )
}
