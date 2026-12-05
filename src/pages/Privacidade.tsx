import PaginaPolitica from '../components/PaginaPolitica'

const CONTATO = 'escreva para usemeloh@gmail.com ou chame no direct do Instagram @usemeloh. Respondemos em até 5 dias, normalmente no mesmo dia.'

export default function Privacidade() {
  return (
    <PaginaPolitica
      rotulo="Política"
      titulo="Privacidade"
      intro="Aqui explicamos, em linguagem simples, quais dados a MELÔH pede e para que usa cada um."
      atualizacao="4 de dezembro de 2026"
      secoes={[
        { titulo: 'Quem cuida dos seus dados', texto: `A MELÔH (Andrea Oliveira dos Santos, CNPJ 64.985.465/0001-21), com endereço administrativo na Rua Ronaldo Jesus Lentisco, 18 · Taboão da Serra, SP · CEP 06786-320. A loja funciona só online. Para falar sobre os seus dados, ${CONTATO} Este é o nosso canal de comunicação sobre dados pessoais.` },
        {
          titulo: 'Quais dados pedimos e para quê',
          texto: 'Usamos os dados para fazer a venda e a entrega que você pediu (execução do contrato, art. 7º, V, da LGPD) e para emitir a nota fiscal (obrigação legal, art. 7º, II). Não usamos os seus dados para anúncios.',
          linhas: [
            { r: 'E-mail', t: 'Enviar os avisos do pedido.' },
            { r: 'Nome completo', t: 'Entrega e nota fiscal.' },
            { r: 'Celular', t: 'Só se precisarmos falar com você sobre o pedido.' },
            { r: 'CPF', t: 'Emitir a nota fiscal.' },
            { r: 'Endereço', t: 'Entregar a bolsa.' },
          ],
        },
        { titulo: 'Pagamento', texto: 'O pagamento é feito na página do Mercado Pago, por Pix, cartão de crédito ou boleto. Os dados do cartão são digitados lá, e a MELÔH não tem acesso a eles. O Mercado Pago trata esses dados conforme a política de privacidade dele.' },
        { titulo: 'Com quem compartilhamos', texto: 'Só com quem precisa para a compra acontecer: o Mercado Pago, que processa o pagamento, a SuperFrete, que calcula o frete e gera o envio, a transportadora, que entrega a bolsa, a Vercel, que hospeda o site, o Supabase, onde ficam os dados dos pedidos, e o Resend, que envia os e-mails do pedido. A Vercel, o Supabase e o Resend guardam os dados em servidores nos Estados Unidos. Essa transferência internacional é feita para executar a sua compra (art. 33, IX, da LGPD), com empresas que adotam medidas de segurança. Não vendemos os seus dados.' },
        { titulo: 'Por quanto tempo guardamos', texto: 'Apagamos os seus dados pessoais 30 dias depois da entrega. Guardamos por mais tempo só o que a lei exige: os registros de acesso ao site (data, hora e endereço IP de cada pedido, consulta ou devolução), por 6 meses, sob sigilo, como manda o Marco Civil da Internet; e as notas fiscais, pelo prazo da legislação fiscal.' },
        { titulo: 'Seus direitos', texto: `Pela LGPD (art. 18), você pode pedir: a confirmação de que tratamos os seus dados e o acesso a eles; a correção de dados errados; a anonimização, o bloqueio ou a eliminação de dados desnecessários; a portabilidade; a informação sobre com quem compartilhamos; e a eliminação dos dados, respeitado o que a lei obriga a guardar. Basta ${CONTATO.replace('escreva', 'escrever').replace('chame', 'chamar')} Se não ficar satisfeita com a resposta, você pode reclamar na Autoridade Nacional de Proteção de Dados (ANPD), em gov.br/anpd.` },
        { titulo: 'Cookies', texto: 'O site não usa cookies de análise nem de anúncios. A sacola e o tema que você escolhe ficam guardados só no seu navegador.' },
      ]}
    />
  )
}
