/*
 * Ponte entre o site e o painel /admin.
 * Os agendamentos feitos no site entram na mesma agenda que o painel lê
 * (armazenamento do navegador), então dá para demonstrar o fluxo completo:
 * cliente agenda no site → aparece no painel da barbearia.
 */
import { barbers, services, shop } from './config'
import { demoData, initial, STORAGE_KEY } from './Admin'

type Row = { id: string; name: string; [key: string]: string }
type Data = Record<'Agenda' | 'Clientes' | 'Serviços' | 'Barbeiros', Row[]>

export function load(): Data {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (saved && ['Agenda', 'Clientes', 'Serviços', 'Barbeiros'].every((k) => Array.isArray(saved[k]))) return demoData(saved)
  } catch { /* armazenamento indisponível */ }
  return demoData(initial)
}

export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
export const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function openDates(): Date[] {
  const out: Date[] = []
  const d = new Date(); d.setHours(12, 0, 0, 0)
  for (let i = 0; out.length < shop.bookingDays && i < 40; i++) {
    const day = new Date(d); day.setDate(d.getDate() + i)
    if (shop.openDays.includes(day.getDay())) out.push(day)
  }
  return out
}

function barberHours(data: Data, id: string) {
  const b = data.Barbeiros.find((x) => x.id === id)
  if (b && b.active !== 'Ativo') return null
  return { start: toMin(b?.start || `${shop.openHour}:00`), end: toMin(b?.end || `${shop.closeHour}:00`) }
}

function isFree(data: Data, barber: string, date: string, start: number, duration: number) {
  const hours = barberHours(data, barber)
  if (!hours || start < hours.start || start + duration > hours.end) return false
  return !data.Agenda.some((a) => a.barber === barber && a.date === date && a.status !== 'Cancelado' &&
    start < toMin(a.time) + Number(a.duration) && start + duration > toMin(a.time))
}

/** Horários do dia, com indicação de quais já estão ocupados. barber = '' → qualquer profissional. */
export function slotsFor(data: Data, date: Date, serviceId: string, barber: string) {
  const duration = services.find((s) => s.id === serviceId)?.duration || 30
  const key = dateKey(date)
  const now = new Date()
  const isToday = dateKey(now) === key
  const out: { time: string; free: boolean; barber: string }[] = []
  for (let m = shop.openHour * 60; m + duration <= shop.closeHour * 60; m += shop.slotStep) {
    if (isToday && m <= now.getHours() * 60 + now.getMinutes() + 30) continue
    const pool = barber ? [barber] : barbers.map((b) => b.id)
    const who = pool.find((b) => isFree(data, b, key, m, duration)) || ''
    out.push({ time: toTime(m), free: !!who, barber: who })
  }
  return out
}

export function saveBooking(b: { service: string; barber: string; date: Date; time: string; name: string; phone: string }) {
  const data = load()
  const service = services.find((s) => s.id === b.service)!
  const phone = b.phone.replace(/\D/g, '')
  let client = data.Clientes.find((c) => (c.phone || '').replace(/\D/g, '') === phone && phone)
  if (!client) {
    client = { id: crypto.randomUUID(), name: b.name.trim(), phone: b.phone, notes: 'Agendou pelo site' }
    data.Clientes.push(client)
  }
  data.Agenda.push({
    id: crypto.randomUUID(), name: client.name, client: client.id, service: service.id, barber: b.barber,
    date: dateKey(b.date), time: b.time, duration: String(service.duration), price: String(service.price), status: 'Confirmado',
  })
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true } catch { return false }
}
