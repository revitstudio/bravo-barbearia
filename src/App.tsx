import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as RPointerEvent } from 'react'
import { barbers, gallery, money, products, services, shop, waLink } from './config'
import type { Product } from './config'
import ProductArt from './ProductArt'
import { dateKey, openDates, load, saveBooking, slotsFor } from './store'

type CartItem = { id: string; qty: number }
const CART_KEY = 'bravo-cart-v1'
const weekday = (d: Date, style: 'short' | 'long' = 'short') => d.toLocaleDateString('pt-BR', { weekday: style }).replace('.', '')
const dayMonth = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')

function Arrow() {
  return <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
}
function Scissors() {
  return <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" /></svg>
}
function Bag() {
  return <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
}

/* ── efeitos globais: revelar ao rolar + botões magnéticos ── */
function useLivePage() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    const watch = () => document.querySelectorAll('[data-reveal]:not(.in)').forEach((el) => io.observe(el))
    watch()
    const mo = new MutationObserver(watch)
    mo.observe(document.body, { childList: true, subtree: true })

    const fine = matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-magnetic]')
      document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((m) => { if (m !== el) m.style.transform = '' })
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`
    }
    if (fine) addEventListener('pointermove', move)
    return () => { io.disconnect(); mo.disconnect(); removeEventListener('pointermove', move) }
  }, [])
}

function openStatus() {
  const now = new Date()
  const h = now.getHours() + now.getMinutes() / 60
  const open = shop.openDays.includes(now.getDay()) && h >= shop.openHour && h < shop.closeHour
  if (open) return { open, text: `Aberto agora · fecha às ${shop.closeHour}h` }
  const next = new Date(now)
  for (let i = 0; i < 8; i++) {
    if (shop.openDays.includes(next.getDay()) && (i > 0 || h < shop.openHour)) break
    next.setDate(next.getDate() + 1)
  }
  const label = dateKey(next) === dateKey(now) ? 'hoje' : weekday(next, 'long')
  return { open, text: `Fechado · abre ${label} às ${shop.openHour}h` }
}

export default function App() {
  useLivePage()
  const [scrolled, setScrolled] = useState(false)
  const [cart, setCart] = useState<CartItem[]>(() => { try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]') } catch { return [] } })
  const [cartOpen, setCartOpen] = useState(false)
  const [bump, setBump] = useState(0)
  const [toast, setToast] = useState('')
  const [preset, setPreset] = useState<{ service?: string; barber?: string; n: number }>({ n: 0 })
  const status = useMemo(openStatus, [])

  useEffect(() => { const f = () => setScrolled(scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  useEffect(() => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)) } catch { /* ok */ } }, [cart])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t) }, [toast])
  useEffect(() => { document.body.style.overflow = cartOpen ? 'hidden' : ''; }, [cartOpen])

  const count = cart.reduce((s, i) => s + i.qty, 0)
  const add = (p: Product) => {
    setCart((c) => c.some((i) => i.id === p.id) ? c.map((i) => i.id === p.id ? { ...i, qty: i.qty + 1 } : i) : [...c, { id: p.id, qty: 1 }])
    setBump((b) => b + 1)
    setToast(`${p.name} foi pra sacola`)
  }
  const setQty = (id: string, qty: number) => setCart((c) => qty <= 0 ? c.filter((i) => i.id !== id) : c.map((i) => i.id === id ? { ...i, qty } : i))
  const book = (p: { service?: string; barber?: string } = {}) => {
    setPreset((x) => ({ ...p, n: x.n + 1 }))
    document.getElementById('agendar')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="site">
      <div className="grain" aria-hidden="true" />
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <a className="brand" href="#top" aria-label={`${shop.name}, início`}>{shop.name}<i /></a>
        <nav aria-label="Navegação principal">
          <a href="#servicos">Serviços</a><a href="#loja">Loja</a><a href="#equipe">Equipe</a><a href="#agendar">Agenda</a>
        </nav>
        <div className="header-actions">
          <button className="cart-btn" onClick={() => setCartOpen(true)} aria-label={`Abrir sacola, ${count} itens`}>
            <Bag /><span key={bump} className={`cart-count ${count ? 'has' : ''}`}>{count}</span>
          </button>
          <button className="btn btn-red btn-sm" data-magnetic onClick={() => book()}>Agendar</button>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <img className="hero-img" src="/images/hero-barber.jpg" alt="Barbearia BRAVO por dentro, com cadeiras e espelhos" />
          <div className="hero-shade" />
          <div className="hero-inner">
            <p className={`status ${status.open ? 'is-open' : ''}`}><span className="dot" />{status.text}</p>
            <h1 className="hero-title">
              <span className="line"><span>Corte bem feito</span></span>
              <span className="line"><span>não sai de <mark>moda.</mark></span></span>
            </h1>
            <div className="hero-foot">
              <p>Cadeira reservada, café passado e um barbeiro que escuta antes de cortar. Agende em 30 segundos, sem ligar pra ninguém.</p>
              <div className="hero-ctas">
                <button className="btn btn-red" data-magnetic onClick={() => book()}><Scissors />Agendar horário</button>
                <a className="btn btn-ghost" data-magnetic href="#loja"><Bag />Ver a loja</a>
              </div>
            </div>
          </div>
          <div className="stamp" aria-hidden="true"><span>Desde</span><b>{shop.since}</b><span>{shop.city}</span></div>
          <div className="pole" aria-hidden="true"><div /></div>
        </section>

        <Marquee />

        {/* SERVIÇOS */}
        <Services onBook={(id) => book({ service: id })} />

        {/* LOJA */}
        <Shop onAdd={add} />

        {/* EQUIPE */}
        <section className="team pad" id="equipe">
          <div className="head" data-reveal>
            <h2 className="title">Quem vai<br />cuidar de <mark>você</mark></h2>
            <p className="head-note">Escolha o barbeiro pelo estilo. Ou deixe com a gente: no agendamento, “sem preferência” pega o primeiro horário livre.</p>
          </div>
          <div className="team-grid">
            {barbers.map((b, i) => (
              <article key={b.id} className="barber" data-reveal style={{ transitionDelay: `${i * 90}ms` }}>
                <div className="barber-photo"><img src={b.image} alt={`Retrato de ${b.name}`} loading="lazy" /><span className="since">na casa desde {b.since}</span></div>
                <div className="barber-info">
                  <div><h3>{b.name}</h3><p>{b.role} · <span>{b.specialties}</span></p></div>
                  <button className="round-btn" onClick={() => book({ barber: b.id })} aria-label={`Agendar com ${b.name}`}><Arrow /></button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* GALERIA */}
        <Gallery />

        {/* AGENDA */}
        <Booking preset={preset} cart={cart} />

        <section className="cta-band" data-reveal>
          <p>Sem fila. Sem ligação.<br />Só chegar e sentar.</p>
          <button className="btn btn-ink" data-magnetic onClick={() => book()}><Scissors />Reservar minha cadeira</button>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-top">
          <div className="brand big">{shop.name}<i /></div>
          <div className="footer-cols">
            <div><h4>Endereço</h4><p>{shop.address}<br />{shop.district}</p><a href={shop.mapsUrl} target="_blank" rel="noopener">Abrir no mapa ↗</a></div>
            <div><h4>Horário</h4><p>Ter — Sáb · {shop.openHour}h às {shop.closeHour}h<br />Domingo e segunda fechado</p></div>
            <div><h4>Contato</h4><p><a href={waLink('Olá! Vim pelo site.')} target="_blank" rel="noopener">WhatsApp ↗</a><br /><a href={`https://instagram.com/${shop.instagram}`} target="_blank" rel="noopener">@{shop.instagram} ↗</a></p></div>
          </div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} {shop.name} {shop.tagline}</span><span>Site por <b>ReVit Studio</b></span></div>
      </footer>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} setQty={setQty} onBook={() => { setCartOpen(false); book() }} />
      <div className={`toast ${toast ? 'show' : ''}`} role="status"><Bag />{toast}<button onClick={() => { setToast(''); setCartOpen(true) }}>Ver sacola</button></div>
      <button className="fab" onClick={() => book()} aria-label="Agendar horário"><Scissors />Agendar</button>
    </div>
  )
}

function Marquee() {
  const words = ['Corte', 'Barba', 'Navalha', 'Toalha quente', 'Degradê', 'Café por conta da casa', 'Hora marcada']
  const row = words.map((w) => <span key={w}>{w}<Scissors /></span>)
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">{row}{row}</div></div>
}

/* ── SERVIÇOS: quadro de preços com foto que segue o cursor ── */
function Services({ onBook }: { onBook: (id: string) => void }) {
  const [hover, setHover] = useState<string | null>(null)
  const img = useRef<HTMLDivElement>(null)
  const onMove = (e: RPointerEvent) => {
    if (img.current) img.current.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 110}px) rotate(${(e.movementX || 0) * 0.4}deg)`
  }
  return (
    <section className="services pad" id="servicos" onPointerMove={onMove}>
      <div className="head" data-reveal>
        <h2 className="title">O cardápio<br />da <mark>cadeira</mark></h2>
        <p className="head-note">Preço fechado, sem surpresa no caixa. Toque em um serviço para já cair no agendamento com ele escolhido.</p>
      </div>
      <ul className="board">
        {services.map((s, i) => (
          <li key={s.id} data-reveal style={{ transitionDelay: `${i * 70}ms` }}>
            <button className="board-row" onClick={() => onBook(s.id)} onPointerEnter={() => setHover(s.id)} onPointerLeave={() => setHover(null)}>
              <span className="board-name">{s.name}<small>{s.description}</small></span>
              <span className="board-dots" />
              <span className="board-time">{s.duration} min</span>
              <span className="board-price">{money(s.price)}</span>
              <span className="board-go">Agendar <Arrow /></span>
            </button>
          </li>
        ))}
      </ul>
      <div ref={img} className={`cursor-img ${hover ? 'show' : ''}`} aria-hidden="true">
        {services.map((s) => <img key={s.id} src={s.image} alt="" className={hover === s.id ? 'on' : ''} />)}
      </div>
    </section>
  )
}

/* ── LOJA ── */
function Shop({ onAdd }: { onAdd: (p: Product) => void }) {
  const cats = ['Tudo', 'Cabelo', 'Barba', 'Kits'] as const
  const [cat, setCat] = useState<(typeof cats)[number]>('Tudo')
  const [added, setAdded] = useState('')
  const list = products.filter((p) => cat === 'Tudo' || p.category === cat)
  return (
    <section className="shop pad" id="loja">
      <div className="head" data-reveal>
        <h2 className="title">O que a gente<br />usa na <mark>cadeira</mark></h2>
        <p className="head-note">Os mesmos produtos da bancada, pra manter o corte em casa. Retire na barbearia ou receba em casa — frete grátis acima de {money(shop.freeShippingFrom)}.</p>
      </div>
      <div className="chips" role="tablist" aria-label="Categorias">
        {cats.map((c) => <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <div className="products">
        {list.map((p, i) => (
          <article key={p.id} className="product" data-reveal style={{ transitionDelay: `${i * 60}ms` }}>
            <div className="product-art" style={{ '--tint': p.tint } as CSSProperties}>
              {p.tag && <span className="product-tag">{p.tag}</span>}
              <ProductArt product={p} />
            </div>
            <div className="product-body">
              <div className="product-line"><h3>{p.name}</h3><span className="price">{money(p.price)}</span></div>
              <p>{p.description}</p>
              <div className="product-line"><small>{p.size}</small>
                <button className={`add ${added === p.id ? 'done' : ''}`} onClick={() => { onAdd(p); setAdded(p.id); setTimeout(() => setAdded(''), 1400) }}>
                  <span className="add-a">+ Sacola</span><span className="add-b">✓ Adicionado</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

/* ── GALERIA: faixa que arrasta ── */
function Gallery() {
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = track.current!
    let down = false, sx = 0, sl = 0
    const d = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; down = true; sx = e.pageX; sl = el.scrollLeft; el.classList.add('drag') }
    const u = () => { down = false; el.classList.remove('drag') }
    const m = (e: PointerEvent) => { if (down) el.scrollLeft = sl - (e.pageX - sx) }
    el.addEventListener('pointerdown', d); addEventListener('pointerup', u); addEventListener('pointermove', m)
    return () => { el.removeEventListener('pointerdown', d); removeEventListener('pointerup', u); removeEventListener('pointermove', m) }
  }, [])
  return (
    <section className="gallery" id="galeria">
      <div className="head pad-x" data-reveal>
        <h2 className="title light">Por dentro<br />da <mark>casa</mark></h2>
        <p className="head-note light">Luz baixa, cadeira de couro e música boa. Arraste para o lado →</p>
      </div>
      <div className="strip" ref={track}>
        {gallery.map(([src, alt], i) => <figure key={src} className={`shot s${i % 3}`}><img src={src} alt={alt} loading="lazy" draggable={false} /></figure>)}
      </div>
    </section>
  )
}

/* ── AGENDAMENTO ── */
function Booking({ preset, cart }: { preset: { service?: string; barber?: string; n: number }; cart: CartItem[] }) {
  const dates = useMemo(openDates, [])
  const [step, setStep] = useState(0)
  const [service, setService] = useState('')
  const [barber, setBarber] = useState<string | null>(null)
  const [date, setDate] = useState<Date>(dates[0])
  const [time, setTime] = useState('')
  const [assigned, setAssigned] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [done, setDone] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!preset.n) return
    setDone(false); setTime('')
    if (preset.service) { setService(preset.service); setStep(preset.barber ? 2 : 1) }
    if (preset.barber) { setBarber(preset.barber); setStep(preset.service ? 2 : 0) }
    if (!preset.service && !preset.barber) setStep(service ? (barber !== null ? 2 : 1) : 0)
  }, [preset.n]) // eslint-disable-line react-hooks/exhaustive-deps

  const data = useMemo(load, [version, done]) // eslint-disable-line react-hooks/exhaustive-deps
  const slots = useMemo(() => service && barber !== null ? slotsFor(data, date, service, barber) : [], [data, date, service, barber])
  useEffect(() => {
    if (step !== 2 || !service || barber === null) return
    if (slotsFor(data, date, service, barber).some((x) => x.free)) return
    const first = dates.find((d) => slotsFor(data, d, service, barber).some((x) => x.free))
    if (first) setDate(first)
  }, [step, service, barber]) // eslint-disable-line react-hooks/exhaustive-deps
  const s = services.find((x) => x.id === service)
  const b = barbers.find((x) => x.id === (assigned || barber))
  const phoneOk = phone.replace(/\D/g, '').length >= 10
  const steps = ['Serviço', 'Barbeiro', 'Dia e hora', 'Seus dados']
  const fmtPhone = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 11)
    return d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d
  }
  const confirm = () => {
    saveBooking({ service, barber: assigned, date, time, name, phone })
    setDone(true); setVersion((v) => v + 1)
  }
  const restart = () => { setDone(false); setStep(0); setService(''); setBarber(null); setTime(''); setAssigned('') }
  const waText = s && b ? `Olá! Acabei de agendar pelo site:\n✂ ${s.name} com ${b.name}\n📅 ${weekday(date, 'long')}, ${dayMonth(date)} às ${time}\nNome: ${name}` +
    (cart.length ? `\n\nQuero retirar na hora: ${cart.map((i) => `${i.qty}× ${products.find((p) => p.id === i.id)?.name}`).join(', ')}` : '') : ''

  return (
    <section className="booking pad" id="agendar">
      <div className="booking-side" data-reveal>
        <h2 className="title">Reserve sua<br /><mark>cadeira</mark></h2>
        <p className="head-note">Quatro passos, menos de um minuto. A confirmação chega no seu WhatsApp.</p>
        {!done && (
          <ol className="progress">
            {steps.map((label, i) => (
              <li key={label} className={i === step ? 'now' : i < step ? 'ok' : ''}>
                <button disabled={i > step} onClick={() => setStep(i)}><span>{i < step ? '✓' : i + 1}</span>{label}</button>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="booking-card" data-reveal>
        {done && s && b ? (
          <div className="ticket">
            <div className="ticket-top">
              <p className="kicker">Horário confirmado</p>
              <h3>Até {weekday(date, 'long')}, {name.split(' ')[0]}!</h3>
              <dl>
                <div><dt>Serviço</dt><dd>{s.name}</dd></div>
                <div><dt>Barbeiro</dt><dd>{b.name}</dd></div>
                <div><dt>Quando</dt><dd>{dayMonth(date)} · {time}</dd></div>
                <div><dt>Valor</dt><dd>{money(s.price)}</dd></div>
              </dl>
            </div>
            <div className="ticket-cut" aria-hidden="true" />
            <div className="ticket-bottom">
              <a className="btn btn-red" href={waLink(waText)} target="_blank" rel="noopener">Receber no WhatsApp <Arrow /></a>
              <div className="ticket-links"><button className="link" onClick={restart}>Agendar outro horário</button><a className="link" href="/admin">Ver como a barbearia recebe ↗</a></div>
            </div>
          </div>
        ) : (
          <div className="step" key={step}>
            {step === 0 && <>
              <h3>O que vamos fazer hoje?</h3>
              <div className="opts">
                {services.map((x) => (
                  <button key={x.id} className={`opt ${service === x.id ? 'sel' : ''}`} onClick={() => { setService(x.id); setTime(''); setStep(1) }}>
                    <strong>{x.name}</strong><small>{x.duration} min</small><em>{money(x.price)}</em>
                  </button>
                ))}
              </div>
            </>}
            {step === 1 && <>
              <h3>Com quem?</h3>
              <div className="opts people">
                <button className={`opt person ${barber === '' ? 'sel' : ''}`} onClick={() => { setBarber(''); setTime(''); setStep(2) }}>
                  <span className="avatar any"><Scissors /></span><strong>Sem preferência</strong><small>Primeiro horário livre</small>
                </button>
                {barbers.map((x) => (
                  <button key={x.id} className={`opt person ${barber === x.id ? 'sel' : ''}`} onClick={() => { setBarber(x.id); setTime(''); setStep(2) }}>
                    <span className="avatar"><img src={x.image} alt="" /></span><strong>{x.name}</strong><small>{x.specialties}</small>
                  </button>
                ))}
              </div>
            </>}
            {step === 2 && <>
              <h3>Qual dia fica bom?</h3>
              <div className="days">
                {dates.map((d) => (
                  <button key={dateKey(d)} className={`day ${dateKey(d) === dateKey(date) ? 'sel' : ''} ${service && barber !== null && !slotsFor(data, d, service, barber).some((x) => x.free) ? 'full' : ''}`} onClick={() => { setDate(d); setTime('') }}>
                    <small>{dateKey(d) === dateKey(new Date()) ? 'hoje' : weekday(d)}</small><b>{d.getDate()}</b><small>{d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</small>
                  </button>
                ))}
              </div>
              <p className="sub">Horários livres {barber ? `com ${barbers.find((x) => x.id === barber)?.name.split(' ')[0]}` : 'na equipe'}</p>
              {slots.some((x) => x.free) ? (
                <div className="slots">
                  {slots.map((x) => (
                    <button key={x.time} disabled={!x.free} className={`slot ${time === x.time ? 'sel' : ''}`} onClick={() => { setTime(x.time); setAssigned(x.barber) }}>{x.time}</button>
                  ))}
                </div>
              ) : <p className="empty">{dateKey(date) === dateKey(new Date()) ? 'Hoje não tem mais horário livre.' : 'Esse dia lotou.'} Escolhe outro dia aí em cima 👆</p>}
              <button className="btn btn-red next" disabled={!time} onClick={() => setStep(3)}>Continuar <Arrow /></button>
            </>}
            {step === 3 && s && <>
              <h3>Pra quem é o horário?</h3>
              <div className="summary">
                <span>{s.name}</span><span>{b?.name}</span><span>{weekday(date)} {dayMonth(date)} · {time}</span><span>{money(s.price)}</span>
              </div>
              <label className="field">Seu nome<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como te chamamos?" autoComplete="name" /></label>
              <label className="field">WhatsApp<input value={phone} onChange={(e) => setPhone(fmtPhone(e.target.value))} placeholder="(41) 99999-9999" inputMode="tel" autoComplete="tel" /></label>
              <button className="btn btn-red next" disabled={name.trim().length < 2 || !phoneOk} onClick={confirm}>Confirmar horário <Arrow /></button>
              <p className="fine">Pagamento na barbearia. Precisa desmarcar? É só avisar no WhatsApp.</p>
            </>}
          </div>
        )}
      </div>
    </section>
  )
}

/* ── SACOLA ── */
function CartDrawer({ open, onClose, cart, setQty, onBook }: { open: boolean; onClose: () => void; cart: CartItem[]; setQty: (id: string, q: number) => void; onBook: () => void }) {
  const [mode, setMode] = useState<'retirar' | 'entrega'>('retirar')
  const [name, setName] = useState('')
  const [addr, setAddr] = useState('')
  const items = cart.map((i) => ({ ...i, p: products.find((p) => p.id === i.id)! })).filter((i) => i.p)
  const subtotal = items.reduce((s, i) => s + i.p.price * i.qty, 0)
  const freight = mode === 'entrega' && subtotal < shop.freeShippingFrom ? 15 : 0
  const missing = shop.freeShippingFrom - subtotal
  const ok = items.length && name.trim().length > 1 && (mode === 'retirar' || addr.trim().length > 5)
  const msg = `Olá! Quero fazer um pedido pelo site:\n${items.map((i) => `• ${i.qty}× ${i.p.name} — ${money(i.p.price * i.qty)}`).join('\n')}\n\nTotal: ${money(subtotal + freight)}\n${mode === 'retirar' ? 'Vou retirar na barbearia.' : `Entrega em: ${addr}`}\nNome: ${name}`
  return (
    <div className={`drawer-wrap ${open ? 'open' : ''}`} aria-hidden={!open}>
      <div className="drawer-bg" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label="Sacola">
        <header><h3>Sua sacola</h3><button className="x" onClick={onClose} aria-label="Fechar">×</button></header>
        {!items.length ? (
          <div className="drawer-empty"><Bag /><p>Sacola vazia por enquanto.</p><a className="link" href="#loja" onClick={onClose}>Ver produtos →</a></div>
        ) : <>
          <ul className="lines">
            {items.map(({ p, qty }) => (
              <li key={p.id}>
                <div className="thumb" style={{ '--tint': p.tint } as CSSProperties}><ProductArt product={p} /></div>
                <div><strong>{p.name}</strong><small>{money(p.price)} · {p.size}</small>
                  <div className="qty"><button onClick={() => setQty(p.id, qty - 1)} aria-label="Menos">−</button><span>{qty}</span><button onClick={() => setQty(p.id, qty + 1)} aria-label="Mais">+</button></div>
                </div>
                <b>{money(p.price * qty)}</b>
              </li>
            ))}
          </ul>
          <div className="ship">
            <div className="seg"><button className={mode === 'retirar' ? 'on' : ''} onClick={() => setMode('retirar')}>Retirar na barbearia</button><button className={mode === 'entrega' ? 'on' : ''} onClick={() => setMode('entrega')}>Receber em casa</button></div>
            {mode === 'entrega' && (missing > 0
              ? <p className="free">Faltam <b>{money(missing)}</b> para o frete grátis<span style={{ '--p': `${Math.min(100, (subtotal / shop.freeShippingFrom) * 100)}%` } as CSSProperties} /></p>
              : <p className="free ok">Frete grátis liberado ✓<span style={{ '--p': '100%' } as CSSProperties} /></p>)}
            {mode === 'retirar' && <p className="hint">Tem horário marcado? Separamos tudo pra você levar no dia. <button className="link" onClick={onBook}>Agendar agora</button></p>}
            <input placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} />
            {mode === 'entrega' && <input placeholder="Endereço de entrega" value={addr} onChange={(e) => setAddr(e.target.value)} />}
          </div>
          <footer>
            <div className="total"><span>Total{freight ? ` (frete ${money(freight)})` : ''}</span><b>{money(subtotal + freight)}</b></div>
            <a className={`btn btn-red full ${ok ? '' : 'off'}`} href={ok ? waLink(msg) : undefined} target="_blank" rel="noopener" aria-disabled={!ok}>Finalizar pelo WhatsApp <Arrow /></a>
            <small className="fine">Você combina o pagamento (Pix, cartão ou dinheiro) direto com a barbearia.</small>
          </footer>
        </>}
      </aside>
    </div>
  )
}
