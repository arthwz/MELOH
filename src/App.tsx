import { BrowserRouter, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import Home from './pages/Home'
import Produto from './pages/Produto'
import Sacola from './pages/Sacola'
import EmBreve from './pages/EmBreve'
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
            {/* Próximas etapas */}
            <Route path="checkout/entrega" element={<CheckoutEntrega />} />
            <Route path="checkout/revisao" element={<CheckoutRevisao />} />
            <Route path="pedido/:id" element={<PedidoRecebido />} />
            <Route path="pagamento-nao-concluido" element={<PagamentoNaoConcluido />} />
            <Route path="acompanhar" element={<Acompanhar />} />
            <Route path="quiz" element={<EmBreve titulo="Descubra a sua" />} />
            <Route path="busca" element={<EmBreve titulo="Busca" />} />
            <Route path="sobre" element={<EmBreve titulo="Sobre a MELÔH" />} />
            <Route path="trocas" element={<EmBreve titulo="Trocas e devoluções" />} />
            <Route path="termos" element={<EmBreve titulo="Termos de compra" />} />
            <Route path="privacidade" element={<EmBreve titulo="Privacidade" />} />
            <Route path="*" element={<NaoEncontrada />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SacolaProvider>
  )
}
