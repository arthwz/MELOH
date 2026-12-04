import { BrowserRouter, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import Home from './pages/Home'
import Produto from './pages/Produto'
import Sacola from './pages/Sacola'
import Sobre from './pages/Sobre'
import Trocas from './pages/Trocas'
import Privacidade from './pages/Privacidade'
import Termos from './pages/Termos'
import Sustentabilidade from './pages/Sustentabilidade'
import TestePagamento from './pages/TestePagamento'
import Admin from './pages/Admin'
import Busca from './pages/Busca'
import Quiz from './pages/Quiz'
import NaoEncontrada from './pages/NaoEncontrada'
import CheckoutEntrega from './pages/CheckoutEntrega'
import CheckoutRevisao from './pages/CheckoutRevisao'
import PedidoRecebido from './pages/PedidoRecebido'
import PagamentoNaoConcluido from './pages/PagamentoNaoConcluido'
import Acompanhar from './pages/Acompanhar'
import { SacolaProvider } from './state/sacola'

export default function App() {
  return (
    <SacolaProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="bolsa/:cor" element={<Produto />} />
            <Route path="sacola" element={<Sacola />} />
            <Route path="checkout/entrega" element={<CheckoutEntrega />} />
            <Route path="checkout/revisao" element={<CheckoutRevisao />} />
            <Route path="pedido/:id" element={<PedidoRecebido />} />
            <Route path="teste-pagamento" element={<TestePagamento />} />
            <Route path="loja" element={<Admin />} />
            <Route path="pagamento-nao-concluido" element={<PagamentoNaoConcluido />} />
            <Route path="acompanhar" element={<Acompanhar />} />
            <Route path="quiz" element={<Quiz />} />
            <Route path="busca" element={<Busca />} />
            <Route path="sobre" element={<Sobre />} />
            <Route path="trocas" element={<Trocas />} />
            <Route path="termos" element={<Termos />} />
            <Route path="privacidade" element={<Privacidade />} />
            <Route path="sustentabilidade" element={<Sustentabilidade />} />
            <Route path="*" element={<NaoEncontrada />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SacolaProvider>
  )
}
