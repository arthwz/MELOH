import { Link } from 'react-router'
export default function NaoEncontrada() {
  return (
    <div className="mx-auto max-w-md px-5 py-20 text-center">
      <p className="rotulo">Erro 404</p>
      <h1 className="text-3xl font-light mt-2">Esta página não existe</h1>
      <p className="text-cacau mt-3">O link pode ter mudado. Talvez você procure por:</p>
      <ul className="mt-6 flex flex-col gap-2"><li><Link className="link" to="/bolsa/azul">Bolsas</Link></li><li><Link className="link" to="/acompanhar">Acompanhar pedido</Link></li><li><Link className="link" to="/trocas">Trocas e devoluções</Link></li></ul>
      <Link to="/" className="btn btn-principal mt-8">Voltar para o início</Link>
    </div>
  )
}
