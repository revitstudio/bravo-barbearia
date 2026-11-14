import './calendar.css'
type Item = { id: string; name: string; [key: string]: string }
export function dateKey(d: Date) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` }
export function weekDates(value: string) {
  const start = new Date(`${value}T12:00:00`)
  start.setDate(start.getDate() - (start.getDay()+6)%7)
  return Array.from({length:7},(_,i) => { const d = new Date(start); d.setDate(d.getDate()+i); return dateKey(d) })
}
export default function WeeklyCalendar({date, onDate, appointments, barbers, services, onEdit, onNew}: {date:string; onDate:(v:string)=>void; appointments:Item[]; barbers:Item[]; services:Item[]; onEdit:(r:Item)=>void; onNew:(date:string)=>void}) {
  const days = weekDates(date)
  const move = (offset:number) => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate()+offset); onDate(dateKey(d)) }
  const format = (day:string, options:Intl.DateTimeFormatOptions) => new Date(`${day}T12:00:00`).toLocaleDateString('pt-BR',options)
  return <section className="weekly-calendar" aria-label="Calendário semanal"><div className="week-navigation"><div><h2>{format(days[0],{day:'numeric',month:'short'})} — {format(days[6],{day:'numeric',month:'short',year:'numeric'})}</h2><p>{appointments.length} agendamentos · Clique em um atendimento para editar</p></div><div className="week-controls"><button onClick={()=>move(-7)} aria-label="Semana anterior">Anterior</button><button onClick={()=>onDate(dateKey(new Date()))}>Hoje</button><button onClick={()=>move(7)} aria-label="Próxima semana">Próxima</button></div></div><div className="week-scroll"><div className="week-grid">{days.map(day => {const items=appointments.filter(a=>a.date===day).sort((a,b)=>a.time.localeCompare(b.time));return <section className="week-day" key={day} aria-label={format(day,{dateStyle:'full'})}><header className={day===dateKey(new Date())?'is-today':''}><span>{format(day,{weekday:'short'})}</span><strong>{format(day,{day:'2-digit'})}</strong><small>{items.length} atendimentos</small></header><div className="week-events">{items.map(a=><button className={`week-event ${a.status==='Cancelado'?'event-cancelled':''}`} key={a.id} onClick={()=>onEdit(a)}><span className="event-time">{a.time} <small>· {a.duration} min</small></span><strong>{a.name}</strong><span>{services.find(s=>s.id===a.service)?.name || 'Serviço'}</span><small>{barbers.find(b=>b.id===a.barber)?.name}</small><span className="event-status">{a.status}{a.demo==='true'?' · Exemplo':''}</span></button>)}{!items.length&&<p className="week-free">Sem agendamentos</p>}<button className="week-add" onClick={()=>onNew(day)}>Agendar neste dia</button></div></section>})}</div></div></section>
}
