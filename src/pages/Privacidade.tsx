import PaginaPolitica from '../components/PaginaPolitica'

const CONTATO = 'escreva para usemeloh@gmail.com ou chame no direct do Instagram @usemeloh. Respondemos em até 12 horas.'

export default function Privacidade() {
  return (
    <PaginaPolitica
      rotulo="Política"
      titulo="Privacidade"
      intro="Aqui explicamos, em linguagem simples, quais dados a MELÔH pede e para que usa cada um."
      atualizacao="29 de novembro de 2026"
      secoes={[
        { titulo: 'Quem cuida dos seus dados', texto: `A MELÔH (Andrea Oliveira dos Santos, CNPJ 64.985.465/0001-21), com endereço administrativo na Rua Ronaldo Jesus Lentisco, 18 · Taboão da Serra, SP · CEP 06786-320. A loja funciona só online. Para falar sobre os seus dados, ${CONTATO}` },
        {
          titulo: 'Quais dados pedimos e para quê',
          linhas: [
            { r: 'E-mail', t: 'Enviar os avisos do pedido.' },
            { r: 'Nome completo', t: 'Entrega e nota fiscal.' },
            { r: 'Celular', t: 'Só se precisarmos falar com você sobre o pedido.' },
            { r: 'CPF', t: 'Emitir a nota fiscal.' },
            { r: 'Endereço', t: 'Entregar a bolsa.' },
          ],
        },
        { titulo: 'Pagamento', texto: 'O pagamento é feito na página do Mercado Pago, por Pix, cartão de crédito ou boleto. Os dados do cartão são digitados lá, e a MELÔH não tem acesso a eles. O Mercado Pago trata esses dados conforme a política de privacidade dele.' },
        { titulo: 'Com quem compartilhamos', texto: 'Só com quem precisa para a compra acontecer: o Mercado Pago, que processa o pagamento, a SuperFrete, que calcula o frete e gera o envio, a transportadora, que entrega a bolsa, a Vercel, que hospeda o site, o Supabase, onde ficam os dados dos pedidos, e o Resend, que envia os e-mails do pedido. Os dados dos pedidos ficam em servidores nos Estados Unidos. Não vendemos os seus dados.' },
        { titulo: 'Por quanto tempo guardamos', texto: 'Apagamos os seus dados pessoais 30 dias depois da entrega. Guardamos por mais tempo só o que a lei exige: os registros de acesso ao site, por 6 meses (Marco Civil da Internet), e as notas fiscais, pelo prazo da legislação fiscal.' },
        { titulo: 'Seus direitos', texto: `Você pode pedir para ver, corrigir ou apagar os seus dados. Basta ${CONTATO.replace('escreva', 'escrever').replace('chame', 'chamar')}` },
        { titulo: 'Cookies', texto: 'O site não usa cookies de análise nem de anúncios. A sacola e o tema que você escolhe ficam guardados só no seu navegador.' },
      ]}
    />
  )
}
