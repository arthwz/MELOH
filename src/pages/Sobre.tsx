import { useEffect } from 'react'
import { Link } from 'react-router'
import Foto from '../components/Foto'
import { DIAS_PRODUCAO, MEDIDAS } from '../../shared/loja'

const ETAPAS = [
  { n: '01', t: 'Você faz o pedido', d: 'Escolhe a cor e a ferragem, dourada ou ônix.' },
  { n: '02', t: 'A Andrea faz a sua bolsa', d: `À mão, em ${DIAS_PRODUCAO} dias úteis. Nada fica parado em estoque.` },
  { n: '03', t: 'A bolsa vai até você', d: 'Pelos Correios, com TAG, saquinho de veludo e caixa.' },
]

const MATERIAL = [
  { r: 'Fio', t: 'Fio de malha premium de 36 mm: 65% poliéster e 35% viscose, com tratamento antipilling.' },
  { r: 'Forro', t: 'Tecido em crepe.' },
  { r: 'Alça', t: 'Corrente banhada, com ferragem dourada ou ônix.' },
  { r: 'Medidas', t: `Largura ${MEDIDAS.largura} × altura ${MEDIDAS.altura} × profundidade ${MEDIDAS.profundidade} cm.` },
]

const corpo = 'text-[15px] leading-[24px]'

export default function Sobre() {
  useEffect(() => { document.title = 'Sobre a MELÔH' }, [])
  return (
    <>
      {/* Abertura */}
      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-12 md:px-16 md:py-24 flex flex-col md:flex-row md:items-center gap-7 md:gap-20">
        <div className="flex flex-col gap-[18px] flex-1">
          <p className="rotulo !text-taupe">Sobre a MELÔH</p>
          <h1 className="text-[34px] leading-[42px] md:text-[48px] md:leading-[56px] font-extralight tracking-[-.01em]">Uma bolsa de cada vez.</h1>
          <p className={`${corpo} text-cacau`}>Cada bolsa é feita à mão, na Grande São Paulo, com fio de malha de 36 mm. Tudo é feito sob encomenda: a sua fica pronta em {DIAS_PRODUCAO} dias úteis.</p>
          <div className="flex flex-col gap-3 pt-2">
            <h2 className="rotulo !text-taupe">A história</h2>
            <p className={corpo}>O crochê faz parte da minha história desde a infância. Aprendi com minha mãe, que aprendeu com minha avó: uma tradição de família que atravessa gerações.</p>
            <p className={corpo}>A MELÔH nasceu da vontade de transformar essa herança em algo novo. Enquanto assistia a uma série, vi uma personagem usando uma bolsa de crochê e pensei: por que não criar algo assim?</p>
            <p className={corpo}>Comecei a pesquisar, descobri os fios de malha premium e desenvolvi um modelo moderno, autoral e feito à mão, longe da ideia tradicional da “bolsa da vovó”.</p>
            <p className={corpo}>O nome MELÔH veio justamente daquela personagem que despertou tudo isso.</p>
            <p className="text-[13px] font-medium text-cacau">Andrea, quem faz cada MELÔH</p>
          </div>
        </div>
        <Foto src="/fotos/instagram-3.jpg" alt="Bolsas MELÔH nas cinco cores, no colo de uma mulher" className="h-[420px] md:h-[640px] md:w-[560px] shrink-0" />
      </section>

      {/* Como é feita */}
      <section className="bg-linho">
        <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-16 md:py-24 flex flex-col gap-5 md:gap-10">
          <h2 className="text-[28px] leading-[36px] md:text-[44px] md:leading-[52px] font-light">Como uma MELÔH é feita</h2>
          <ol className="grid md:grid-cols-3 gap-5 md:gap-8">
            {ETAPAS.map((e) => (
              <li key={e.n} className="border-t border-grafite pt-4 flex flex-col gap-2">
                <span aria-hidden="true" className="text-[28px] leading-[34px] md:text-[36px] md:leading-[44px] font-extralight">{e.n}</span>
                <h3 className="text-[16px] leading-[22px] font-medium">{e.t}</h3>
                <p className="text-[14px] leading-[22px] text-cacau">{e.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Material */}
      <section className="mx-auto max-w-[1440px] px-5 py-12 md:px-16 md:py-24 flex flex-col md:flex-row md:items-center gap-6 md:gap-20">
        <Foto src="/fotos/instagram-4.jpg" alt="Detalhe do crochê azul, da corrente e da plaquinha MELÔH" className="h-[300px] md:h-[480px] md:w-[560px] shrink-0" />
        <div className="flex flex-col gap-4 flex-1">
          <h2 className="text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-light">Do que ela é feita</h2>
          <dl>
            {MATERIAL.map((m) => (
              <div key={m.r} className="py-3 border-b border-fio flex flex-col gap-1">
                <dt className="rotulo !text-taupe">{m.r}</dt>
                <dd className={corpo}>{m.t}</dd>
              </div>
            ))}
          </dl>
          <Link to="/sustentabilidade" className="text-[14px] font-medium text-taupe underline underline-offset-4 w-fit">Ver como cuidar e a página de sustentabilidade</Link>
        </div>
      </section>

      {/* Convite */}
      <section className="bg-linho">
        <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-14 md:px-16 md:py-24 flex flex-col md:flex-row md:items-center gap-6 md:gap-20">
          <Foto src="/fotos/dia-a-dia-1.jpg" alt="Mulher usando a bolsa MELÔH Cappuccino com ferragem dourada" className="h-[420px] md:h-[560px] md:w-[460px] shrink-0" />
          <div className="flex flex-col gap-[18px] md:max-w-[480px]">
            <h2 className="text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-light">Escolha a sua cor</h2>
            <p className={`${corpo} text-cacau`}>Azul, preta, off-white, verde ou cappuccino. Em dúvida, o quiz ajuda a escolher em 4 perguntas.</p>
            <Link to="/#cores" className="btn btn-principal md:w-[300px]">Ver as bolsas</Link>
            <Link to="/quiz" className="btn btn-contorno md:w-[300px]">Descubra a sua</Link>
          </div>
        </div>
      </section>
    </>
  )
}
