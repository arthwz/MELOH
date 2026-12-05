import type { Cor, Ferragem } from '../../shared/loja'

export interface InfoCor {
  cor: Cor
  amostra: string // cor da bolinha do seletor
  ferragemPadrao: Ferragem
  fotos: string[] // /fotos/<cor>-1.jpg ... (exportar do Figma)
  alt: string
}

// Galeria: fotos do produto (sem a parte de trás) e uma foto da modelo usando a bolsa, na 2ª posição.
const fotos = (slug: string, nums: (number | string)[]) => nums.map((n) => `/fotos/${slug}-${n}.jpg`)

export const CATALOGO: Record<Cor, InfoCor> = {
  Azul: { cor: 'Azul', amostra: '#2F4B6E', ferragemPadrao: 'Ônix', fotos: fotos('azul', [1, 'modelo', 2, 3, 4]), alt: 'Bolsa MELÔH de crochê azul com corrente ônix' },
  Preta: { cor: 'Preta', amostra: '#1F1F1F', ferragemPadrao: 'Ônix', fotos: fotos('preta', ['frente', 'modelo', 3, 5]), alt: 'Bolsa MELÔH de crochê preta com corrente ônix' },
  'Off-white': { cor: 'Off-white', amostra: '#EFE8DC', ferragemPadrao: 'Dourada', fotos: fotos('off-white', [1, 'modelo', 2, 3, 4]), alt: 'Bolsa MELÔH de crochê off-white com corrente dourada' },
  Verde: { cor: 'Verde', amostra: '#4C6A53', ferragemPadrao: 'Ônix', fotos: fotos('verde', [1, 'modelo', 2, 4]), alt: 'Bolsa MELÔH de crochê verde com corrente ônix' },
  Cappuccino: { cor: 'Cappuccino', amostra: '#A68A6D', ferragemPadrao: 'Dourada', fotos: fotos('cappuccino', ['frente', 'modelo', 1, 'lateral']), alt: 'Bolsa MELÔH de crochê cappuccino com corrente dourada' },
}
