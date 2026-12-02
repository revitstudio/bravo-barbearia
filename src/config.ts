/*
 * ─────────────────────────────────────────────────────────────
 *  CONFIGURAÇÃO DA BARBEARIA
 *  Para vender este site a outra barbearia, edite só este arquivo:
 *  nome, contato, horários, serviços, equipe e produtos da loja.
 * ─────────────────────────────────────────────────────────────
 */

export type Service = { id: string; name: string; description: string; price: number; duration: number; image: string }
export type Barber = { id: string; name: string; role: string; specialties: string; image: string; since: string }
export type Product = {
  id: string
  name: string
  category: 'Cabelo' | 'Barba' | 'Kits'
  price: number
  description: string
  size: string
  art: 'tin' | 'dropper' | 'tube' | 'bottle' | 'comb' | 'box'
  tint: string
  tag?: string
  /** Foto real do produto (ex.: '/images/produtos/pomada.jpg'). Sem foto, o site mostra a ilustração. */
  photo?: string
}

export const shop = {
  name: 'BRAVO',
  tagline: 'Barbearia & Estilo',
  city: 'Curitiba',
  address: 'Rua Visconde do Rio Branco, 814',
  district: 'Centro · Curitiba · PR',
  mapsUrl: 'https://maps.google.com/?q=Rua+Visconde+do+Rio+Branco+814+Curitiba',
  instagram: 'bravobarbearia',
  // WhatsApp da barbearia: só dígitos, com 55 + DDD
  whatsapp: '5541999999999',
  since: '2019',
  // 0 = domingo … 6 = sábado
  openDays: [2, 3, 4, 5, 6],
  openHour: 9,
  closeHour: 20,
  slotStep: 30,
  bookingDays: 14,
  freeShippingFrom: 150,
}

export const services: Service[] = [
  { id: 'corte', name: 'Corte assinatura', description: 'Conversa, corte na tesoura ou máquina, lavagem e finalização.', price: 85, duration: 50, image: '/images/gallery-cut.jpg' },
  { id: 'barba', name: 'Barba clássica', description: 'Toalha quente, navalha, desenho e hidratação.', price: 65, duration: 40, image: '/images/gallery-shave.jpg' },
  { id: 'combo', name: 'Ritual BRAVO', description: 'Corte + barba completos, com toalha quente e massagem.', price: 135, duration: 85, image: '/images/gallery-interior.jpg' },
  { id: 'manutencao', name: 'Manutenção', description: 'Pezinho, contornos e nuca entre um corte e outro.', price: 42, duration: 25, image: '/images/gallery-tools.jpg' },
]

export const barbers: Barber[] = [
  { id: 'raul', name: 'Raul Nogueira', role: 'Fundador', specialties: 'Tesoura · Clássicos', image: '/images/barber-raul.jpg', since: '2019' },
  { id: 'davi', name: 'Davi Monteiro', role: 'Barbeiro', specialties: 'Degradê · Textura', image: '/images/barber-davi.jpg', since: '2021' },
  { id: 'caio', name: 'Caio Ferraz', role: 'Barbeiro', specialties: 'Barba · Navalha', image: '/images/barber-caio.jpg', since: '2020' },
]

export const products: Product[] = [
  { id: 'pomada', name: 'Pomada Poderoso', category: 'Cabelo', price: 59, size: '150 g', description: 'Probelle. Efeito matte e fixação média: não pesa nem brilha.', art: 'tin', tint: '#b8925a', tag: 'Mais vendida', photo: '/images/produtos/pomada.webp' },
  { id: 'oleo', name: 'Óleo Ice Forest', category: 'Barba', price: 49, size: '30 ml', description: 'Barba de Macho. Hidrata, dá brilho e deixa a barba macia.', art: 'dropper', tint: '#7a3b1e', photo: '/images/produtos/oleo.webp' },
  { id: 'balm', name: 'Balm Modelador', category: 'Barba', price: 45, size: '60 g', description: 'Doma os fios rebeldes e deixa a barba alinhada o dia todo.', art: 'tin', tint: '#2f4a3a' },
  { id: 'shampoo', name: 'Shampoo 2 em 1', category: 'Cabelo', price: 42, size: '250 ml', description: 'Cabelo e barba. Limpa sem ressecar.', art: 'bottle', tint: '#1d2d44' },
  { id: 'gel', name: 'Shaving Gel Menthol', category: 'Barba', price: 38, size: '500 ml', description: 'Classic Barber. Transparente, refresca e acalma a pele na navalha.', art: 'tube', tint: '#2f8fd1', photo: '/images/produtos/gel.webp' },
  { id: 'pente', name: 'Pente de Madeira', category: 'Barba', price: 29, size: 'Madeira', description: 'Antiestático, para alinhar barba e bigode sem quebrar os fios.', art: 'comb', tint: '#a8743f', photo: '/images/produtos/pente.webp' },
  { id: 'kit', name: 'Kit Ritual BRAVO', category: 'Kits', price: 139, size: '4 itens', description: 'Pomada, óleo, balm e pente numa caixa para presente.', art: 'box', tint: '#b8925a', tag: 'Presente' },
]

export const gallery: [string, string][] = [
  ['/images/gallery-interior.jpg', 'Interior da barbearia'],
  ['/images/gallery-shave.jpg', 'Acabamento de barba com navalha'],
  ['/images/hero-barber.jpg', 'Barbeiro trabalhando'],
  ['/images/gallery-tools.jpg', 'Ferramentas de barbeiro'],
  ['/images/gallery-cut.jpg', 'Corte masculino sendo finalizado'],
]

export const money = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const waLink = (text: string) => `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(text)}`
