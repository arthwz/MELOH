import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

/** Link escondido para compras de teste reais (R$ 15). O código é conferido no servidor. */
export default function TestePagamento() {
  const [params] = useSearchParams()
  const nav = useNavigate()
  useEffect(() => {
    const c = params.get('codigo')
    try {
      if (params.get('sair') !== null) sessionStorage.removeItem('meloh:codigoTeste')
      else if (c) sessionStorage.setItem('meloh:codigoTeste', c)
    } catch { /* sem armazenamento */ }
    nav(params.get('sair') !== null ? '/' : '/bolsa/azul', { replace: true })
  }, [params, nav])
  return null
}
