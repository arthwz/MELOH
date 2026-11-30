import { Link } from 'react-router'
import PaginaPolitica from '../components/PaginaPolitica'
import { DIAS_PRODUCAO } from '../../shared/loja'

export default function Termos() {
  return (
    <PaginaPolitica
      rotulo="Termos"
      titulo="Termos de compra"
      intro="As regras de compra na MELÔH, em poucas linhas."
      atualizacao="29 de novembro de 2026"
      secoes={[
        { titulo: 'Quem vende', texto: 'A MELÔH (Andrea Oliveira dos Santos, CNPJ 64.985.465/0001-21), com endereço administrativo na Rua Ronaldo Jesus Lentisco, 18 · Taboão da Serra, SP · CEP 06786-320. A loja funciona só online. As bolsas são feitas à mão.' },
        { titulo: 'Feita sob encomenda', texto: `Cada bolsa é feita depois do pedido e fica pronta em ${DIAS_PRODUCAO} dias úteis, contados a partir da confirmação do pagamento.` },
        {
          titulo: 'Preço e pagamento',
          linhas: [
            { r: 'Pix', t: '10% de desconto. O desconto vale só no Pix.' },
            { r: 'Crédito', t: 'Em até 3x sem juros, sobre o total com frete.' },
            { r: 'Boleto', t: 'À vista. A produção começa quando o boleto é compensado, em até 3 dias úteis.' },
          ],
        },
        { titulo: 'Entrega', texto: `O prazo total é a soma dos ${DIAS_PRODUCAO} dias úteis de produção com o prazo do frete para o seu CEP. O frete é grátis em compras acima de R$ 700. Se a entrega atrasar mais de 10 dias além do prazo previsto, você recebe um cupom de 10% de desconto para a próxima compra. Se a encomenda se perder, devolvemos o valor pago.` },
        {
          titulo: 'Trocas e devoluções',
          texto: 'Troca em até 30 dias corridos e devolução em até 7 dias corridos, contados do recebimento. O estorno volta pela mesma forma de pagamento. O frete da devolução também é por conta da MELÔH.',
          extra: <Link to="/trocas" className="font-medium text-taupe underline underline-offset-4 w-fit">Ler a política completa</Link>,
        },
        {
          titulo: 'Acompanhar o pedido',
          texto: 'Não é preciso criar conta. Para acompanhar, use o número do pedido e o e-mail da compra.',
          extra: <Link to="/acompanhar" className="font-medium text-taupe underline underline-offset-4 w-fit">Acompanhar pedido</Link>,
        },
        { titulo: 'Atendimento', texto: 'Pelo e-mail usemeloh@gmail.com ou pelo direct do Instagram @usemeloh.' },
        { titulo: 'Mudanças nestes termos', texto: 'Se os termos mudarem, a nova versão aparece nesta página com a data.' },
      ]}
    />
  )
}
