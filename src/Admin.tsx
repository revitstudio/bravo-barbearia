import { useState } from 'react'
import type { FormEvent } from 'react'
import './admin.css'
import WeeklyCalendar, { weekDates } from './WeeklyCalendar'
import { products as catalog } from './config'

type Row = { id: string; name: string; [key: string]: string }
type Section = 'Agenda' | 'Clientes' | 'Serviços' | 'Barbeiros' | 'Produtos'
type Data = Record<Section, Row[]>
export const STORAGE_KEY = 'bravo-admin-v1'
const key = STORAGE_KEY
export const initial: Data = { Agenda: [], Clientes: [], Serviços: [
  { id: 'corte', name: 'Corte assinatura', price: '85', duration: '50' },
  { id: 'barba', name: 'Barba clássica', price: '65', duration: '40' },
  { id: 'combo', name: 'Ritual BRAVO', price: '135', duration: '85' },
  { id: 'manutencao', name: 'Manutenção', price: '42', duration: '25' }
], Barbeiros: [
  { id: 'raul', name: 'Raul Nogueira', specialty: 'Tesoura · Clássicos', start: '09:00', end: '19:00', active: 'Ativo' },
  { id: 'davi', name: 'Davi Monteiro', specialty: 'Degradê · Textura', start: '09:00', end: '19:00', active: 'Ativo' },
  { id: 'caio', name: 'Caio Ferraz', specialty: 'Barba · Acabamento', start: '09:00', end: '19:00', active: 'Ativo' }
], Produtos: catalog.map(p => ({ id: p.id, name: p.name, category: p.category, price: String(p.price), size: p.size, description: p.description, photo: p.photo || '', tag: p.tag || '', stock: '12', active: 'À venda' })) }
/** Completa dados salvos por versões antigas do painel (ex.: sem a aba Produtos). */
export function normalize(saved: Partial<Data> | null): Data | null {
  if (!saved || !(['Agenda','Clientes','Serviços','Barbeiros'] as Section[]).every(k => Array.isArray(saved[k]))) return null
  return { ...initial, ...saved, Produtos: Array.isArray(saved.Produtos) ? saved.Produtos : initial.Produtos } as Data
}
/** Reduz a foto enviada e guarda como imagem no próprio navegador. */
function shrinkPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image(); const url = URL.createObjectURL(file)
    img.onload = () => {
      const s = Math.min(1, 700 / Math.max(img.width, img.height))
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/webp', 0.85))
    }
    img.onerror = reject; img.src = url
  })
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` }
const minutes = (s: string) => { const [h,m] = s.split(':').map(Number); return h*60+m }
const money = (v: string | number) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export function demoData(base: Data): Data {
  if (base.Clientes.length || base.Agenda.length) return base
  const names = ['Lucas Almeida','Pedro Martins','Gabriel Costa','Rafael Lima','Bruno Oliveira','Felipe Santos','André Ribeiro','Matheus Rocha']
  const clients = names.map((name,i) => ({id:'demo-client-'+i,name,phone:'Telefone não informado',notes:['Prefere corte na tesoura','Cliente de corte e barba','Prefere horário da tarde','Manutenção quinzenal'][i%4]+' · Cliente fictício',demo:'true'}))
  const days = weekDates(today())
  const agenda: Row[] = []
  for (let week=-1;week<=2;week++) for(let d=0;d<6;d++) for(let slot=0;slot<3;slot++) {
    const dt=new Date(days[d]+'T12:00:00'); dt.setDate(dt.getDate()+week*7)
    const dayKey = dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0')
    const client=clients[(d+slot)%clients.length], service=base.Serviços[(d+slot)%base.Serviços.length], barber=base.Barbeiros[(d+slot)%base.Barbeiros.length]
    if (!service || !barber) continue
    agenda.push({id:'demo-'+week+'-'+d+'-'+slot,name:client.name,client:client.id,service:service.id,barber:barber.id,date:dayKey,time:['09:00','11:00','15:00'][slot],duration:service.duration,price:service.price,status:week<0?'Concluído':d===2&&slot===2?'Cancelado':'Confirmado',demo:'true'})
  }
  return {...base,Clientes:clients,Agenda:agenda}
}
export default function Admin() {
  const [data, setData] = useState<Data>(() => { try { const saved = normalize(JSON.parse(localStorage.getItem(key) || 'null')); return saved ? demoData(saved) : demoData(initial) } catch { return demoData(initial) } })
  const [section, setSection] = useState<Section>('Agenda')
  const [date, setDate] = useState(today)
  const [view, setView] = useState<'week' | 'day'>('week')
  const [barber, setBarber] = useState('')
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState<Row | null>(null)
  const [message, setMessage] = useState('')
  const commit = (next: Data) => { try { localStorage.setItem(key, JSON.stringify(next)); setData(next); setDraft(null); setMessage('Alterações salvas neste navegador.') } catch { setMessage('Não foi possível salvar. Verifique o armazenamento do navegador.') } }
  const change = (field: string, value: string) => setDraft(d => d ? { ...d, [field]: value } : d)
  const name = (s: Section, id: string) => data[s].find(r => r.id === id)?.name || 'Cadastro indisponível'
  const save = (event: FormEvent) => {
    event.preventDefault(); if (!draft) return
    const row: Row = { ...draft, name: draft.name.trim() }
    if (section !== 'Agenda' && !row.name) return setMessage('Informe um nome válido.')
    if (section === 'Barbeiros' && row.start >= row.end) return setMessage('O fim do expediente deve ser depois do início.')
    if (section === 'Produtos' && !(Number(row.price) > 0)) return setMessage('Informe um preço válido.')
    if (section === 'Agenda') {
      const professional = data.Barbeiros.find(b => b.id === row.barber)
      const service = data.Serviços.find(s => s.id === row.service)
      if (!professional || !service || !data.Clientes.some(c => c.id === row.client)) return setMessage('Selecione cliente, serviço e barbeiro válidos.')
      row.name = name('Clientes', row.client)
      row.duration = service.duration; row.price = service.price
      const start = minutes(row.time), end = start + Number(row.duration)
      if (row.status !== 'Cancelado') {
        if (professional.active !== 'Ativo') return setMessage('Este barbeiro está inativo.')
        if (start < minutes(professional.start) || end > minutes(professional.end)) return setMessage('O atendimento deve caber no expediente do barbeiro.')
        if (data.Agenda.some(a => a.id !== row.id && a.barber === row.barber && a.date === row.date && a.status !== 'Cancelado' && start < minutes(a.time)+Number(a.duration) && end > minutes(a.time))) return setMessage('Há outro atendimento neste intervalo. Escolha outro horário.')
      }
    }
    commit({ ...data, [section]: data[section].some(r => r.id === row.id) ? data[section].map(r => r.id === row.id ? row : r) : [...data[section], row] })
  }
  const remove = (id: string) => { if (window.confirm('Excluir este produto da loja?')) { commit({ ...data, Produtos: data.Produtos.filter(r => r.id !== id) }); setMessage('Produto excluído. A loja do site já foi atualizada.') } }
  const photoField = () => <label className="admin-photo">Foto do produto{draft?.photo ? <img src={draft.photo} alt="" /> : <span>Sem foto</span>}<input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; if (!f) return; try { change('photo', await shrinkPhoto(f)) } catch { setMessage('Não foi possível ler essa imagem.') } }} /></label>
  const field = (label: string, id: string, type = 'text', optional = false) => <label>{label}<input required={!optional} type={type} min={type === 'number' ? (id === 'duration' ? '1' : '0') : undefined} step={id === 'price' ? '.01' : undefined} value={draft?.[id] || ''} onChange={e => change(id,e.target.value)} /></label>
  const select = (label: string, id: string, options: { id: string; name: string }[]) => <label>{label}<select required value={draft?.[id] || ''} onChange={e => change(id,e.target.value)}><option value="">Selecione</option>{options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
  const dates = weekDates(date)
  const weekly = data.Agenda.filter(a => dates.includes(a.date) && (!barber || a.barber === barber) && a.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  const day = (view === 'week' ? weekly : data.Agenda.filter(a => a.date === date && (!barber || a.barber === barber))).filter(a => a.status !== 'Cancelado')
  const rows = data[section].filter(r => (section !== 'Agenda' || (r.date === date && (!barber || r.barber === barber))) && r.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())).sort((a,b) => section === 'Agenda' ? a.time.localeCompare(b.time) : a.name.localeCompare(b.name))
  return <div className="admin-shell"><aside className="admin-sidebar"><a className="brand" href="/">BRAVO<span>.</span></a><p>Gestão da barbearia</p><nav aria-label="Administração">{(Object.keys(initial) as Section[]).map(s => <button key={s} aria-current={s === section ? 'page' : undefined} onClick={() => { setSection(s); setDraft(null); setQuery(''); setMessage('') }}>{s}</button>)}</nav><a href="/">Voltar ao site ↗</a></aside><main className="admin-main"><header><div><h1>{section}</h1><p>{section === 'Produtos' ? 'O que entra aqui aparece na loja do site.' : 'Seu dia, bem organizado.'}</p></div><button className="admin-primary" onClick={() => { setMessage(''); setDraft(section === 'Produtos' ? { id: crypto.randomUUID(), name: '', category: 'Cabelo', price: '', size: '', description: '', photo: '', tag: '', stock: '10', active: 'À venda' } : { id: crypto.randomUUID(), name: '', date, time: '09:00', status: 'Confirmado', start: '09:00', end: '19:00', active: 'Ativo' }) }}>{section === 'Agenda' ? 'Novo agendamento' : section === 'Clientes' ? 'Novo cliente' : section === 'Serviços' ? 'Novo serviço' : section === 'Produtos' ? 'Novo produto' : 'Novo barbeiro'}</button></header>
    <p className="admin-notice">Área sem autenticação · Dados locais deste navegador. Os horários marcados pelo site aparecem aqui, e os produtos editados aqui aparecem na loja do site (neste navegador). Os cadastros marcados como exemplo são fictícios.</p>
    <div className="admin-summary"><span><strong>{day.length}</strong> atendimentos {view === 'week' ? 'na semana' : 'no dia'}</span><span><strong>{money(day.reduce((sum,a) => sum+Number(a.price),0))}</strong> valor previsto</span><span><strong>{data.Barbeiros.filter(b => b.active === 'Ativo').length}</strong> barbeiros ativos</span></div>
    <p role="status" className="admin-message">{message}</p>
    {draft && <form className="admin-editor" onSubmit={save}><h2>{data[section].some(r => r.id === draft.id) ? 'Editar cadastro' : 'Adicionar cadastro'}</h2><div className="admin-fields">{section === 'Agenda' ? <>{select('Cliente','client',data.Clientes)}{select('Serviço','service',data.Serviços)}{select('Barbeiro','barber',data.Barbeiros)}{field('Data','date','date')}{field('Horário','time','time')}{select('Situação','status',['Confirmado','Concluído','Cancelado'].map(id => ({id,name:id})))}</> : <>{field('Nome','name')}{section === 'Clientes' && <>{field('Telefone','phone','tel')}{field('Observações','notes')}</>}{section === 'Serviços' && <>{field('Preço (R$)','price','number')}{field('Duração (minutos)','duration','number')}</>}{section === 'Produtos' && <>{select('Categoria','category',['Cabelo','Barba','Kits','Acessórios'].map(id => ({id,name:id})))}{field('Preço (R$)','price','number')}{field('Tamanho / conteúdo','size','text',true)}{field('Descrição','description','text',true)}{field('Estoque (unidades)','stock','number')}{select('Situação','active',['À venda','Pausado'].map(id => ({id,name:id})))}{field('Selo (ex.: Mais vendido)','tag','text',true)}{photoField()}</>}{section === 'Barbeiros' && <>{field('Especialidades','specialty')}{field('Início do expediente','start','time')}{field('Fim do expediente','end','time')}{select('Situação','active',['Ativo','Inativo'].map(id => ({id,name:id})))}</>}</>}</div>{section === 'Agenda' && !data.Clientes.length && <p>Cadastre um cliente na aba Clientes antes de agendar.</p>}<div className="admin-actions"><button className="admin-primary" type="submit">Salvar alterações</button><button type="button" onClick={() => setDraft(null)}>Cancelar</button>{section === 'Produtos' && data.Produtos.some(r => r.id === draft.id) && <button type="button" className="admin-danger" onClick={() => remove(draft.id)}>Excluir produto</button>}</div></form>}
    <section className="admin-list" aria-label={section}><div className="admin-toolbar"><label>Buscar por nome<input type="search" placeholder="Digite para buscar…" value={query} onChange={e => setQuery(e.target.value)} /></label>{section === 'Agenda' && <><label>Data<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label><label>Equipe<select value={barber} onChange={e => setBarber(e.target.value)}><option value="">Todos os barbeiros</option>{data.Barbeiros.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label></>}</div>
    {section === 'Agenda' && <div className="week-view-toggle" aria-label="Visualização"><button aria-pressed={view==='week'} onClick={()=>setView('week')}>Semana</button><button aria-pressed={view==='day'} onClick={()=>setView('day')}>Lista do dia</button></div>}
    {section === 'Agenda' && view === 'week' ? <WeeklyCalendar date={date} onDate={setDate} appointments={weekly} barbers={data.Barbeiros} services={data.Serviços} onEdit={r=>{setDraft({...r});setMessage('');window.scrollTo({top:0,behavior:'smooth'})}} onNew={day=>{setDraft({id:crypto.randomUUID(),name:'',date:day,time:'09:00',barber,status:'Confirmado'});setMessage('');window.scrollTo({top:0,behavior:'smooth'})}} /> : !rows.length ? <div className="admin-empty"><h2>{section === 'Agenda' ? 'Espaço para o próximo corte.' : 'Nenhum cadastro encontrado.'}</h2><p>{section === 'Agenda' ? 'Os agendamentos desta data aparecerão aqui. Use Novo agendamento para começar.' : 'Adicione um cadastro ou ajuste sua busca.'}</p></div> : <div className="admin-table-wrap"><table><thead><tr><th>{section === 'Agenda' ? 'Horário / cliente' : section === 'Produtos' ? 'Produto' : 'Nome'}</th><th>Detalhes</th><th>{section === 'Agenda' || section === 'Barbeiros' ? 'Situação' : section === 'Produtos' ? 'Estoque' : 'Informações'}</th><th>Ações</th></tr></thead><tbody>{rows.map(r => <tr key={r.id}><td>{section === 'Produtos' && (r.photo ? <img className="admin-thumb" src={r.photo} alt="" /> : <span className="admin-thumb" />)}<strong>{section === 'Agenda' && `${r.time} · `}{r.name}</strong>{section === 'Agenda' && <small>{name('Serviços',r.service)} · {r.duration} min</small>}</td><td>{section === 'Agenda' ? name('Barbeiros',r.barber) : section === 'Produtos' ? `${money(r.price)}${r.size ? ` · ${r.size}` : ''}` : section === 'Serviços' ? money(r.price) : section === 'Clientes' ? r.phone : r.specialty}</td><td>{section === 'Agenda' ? <span className="admin-badge">{r.status}</span> : section === 'Serviços' ? `${r.duration} min` : section === 'Clientes' ? r.notes : section === 'Produtos' ? <span className="admin-badge">{Number(r.stock) <= 0 ? 'Esgotado' : r.active} · {r.stock} un.</span> : `${r.active} · ${r.start}–${r.end}`}</td><td><button onClick={() => { setDraft({...r}); setMessage(''); window.scrollTo({top:0,behavior:'smooth'}) }} aria-label={`Editar ${r.name}`}>Editar</button></td></tr>)}</tbody></table></div>}</section><p className="admin-footnote">BRAVO · Administração</p></main></div>
}
