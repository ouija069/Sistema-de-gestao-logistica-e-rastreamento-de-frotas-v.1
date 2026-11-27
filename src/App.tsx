import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, Anchor, ArrowDownRight, ArrowUpRight, Bell, Boxes, CalendarDays, Check, ChevronDown, CircleAlert, Clock3, Gauge, LayoutDashboard, MapPin, Menu, Plus, Search, Settings2, Truck, Wrench, X } from 'lucide-react'
import 'leaflet/dist/leaflet.css'

type Role = 'Administrador' | 'Operador de pátio' | 'Motorista'
type Vehicle = { plate: string; name: string; type: string; status: string; driver: string; mileage: number; nextServiceMileage: number; latitude: number; longitude: number }
type WindowItem = { id?: number; vehicle: string; operation: string; location: string; status: string; time: string; duration: number }
type Maintenance = { vehicle: string; service: string; status: string; due: string; mileage: number }
const apiBase = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api'
const roleUsers: Record<Role, { username: string; password: string }> = {
  Administrador: { username: 'admin', password: 'admin123' },
  'Operador de pátio': { username: 'operador', password: 'operador123' },
  Motorista: { username: 'motorista', password: 'motorista123' },
}

async function apiRequest<T>(path: string, role: Role, init: RequestInit = {}): Promise<T> {
  const credentials = roleUsers[role]
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${btoa(`${credentials.username}:${credentials.password}`)}`,
      ...init.headers,
    },
  })
  if (!response.ok) throw new Error(`API respondeu ${response.status}`)
  return response.status === 204 ? undefined as T : response.json() as Promise<T>
}

const initialVehicles: Vehicle[] = [
  { plate: 'QXZ-4A21', name: 'Volvo FH 540', type: 'Cavalo mecânico', status: 'Em rota', driver: 'Marcos Oliveira', mileage: 84200, nextServiceMileage: 85000, latitude: -23.9608, longitude: -46.3331 },
  { plate: 'RTA-9B72', name: 'Scania R 450', type: 'Cavalo mecânico', status: 'No pátio', driver: 'Ana Costa', mileage: 51640, nextServiceMileage: 60000, latitude: -23.9535, longitude: -46.3201 },
  { plate: 'FJK-2C18', name: 'Mercedes Actros', type: 'Caminhão basculante', status: 'Aguardando', driver: 'João Santos', mileage: 124800, nextServiceMileage: 125000, latitude: -23.975, longitude: -46.35 },
  { plate: 'PML-7D55', name: 'Caminhão fora de estrada', type: 'Minerador', status: 'Manutenção', driver: 'Carlos Lima', mileage: 212400, nextServiceMileage: 215000, latitude: -23.965, longitude: -46.34 },
]
const initialWindows: WindowItem[] = [
  { vehicle: 'QXZ-4A21', operation: 'Descarga de minério', location: 'Píer 2 · Terminal leste', status: 'Em operação', time: '08:15', duration: 45 },
  { vehicle: 'RTA-9B72', operation: 'Carregamento de contêiner', location: 'Pátio C · Portão 4', status: 'Agendada', time: '09:00', duration: 60 },
  { vehicle: 'FJK-2C18', operation: 'Expedição de carga', location: 'Balança norte', status: 'Atrasada', time: '07:45', duration: 35 },
  { vehicle: 'PML-7D55', operation: 'Inspeção de equipamento', location: 'Oficina central', status: 'Concluída', time: '07:00', duration: 50 },
]
const initialMaintenance: Maintenance[] = [
  { vehicle: 'FJK-2C18', service: 'Revisão preventiva', status: 'Programada', due: '30 nov, 2026', mileage: 125000 },
  { vehicle: 'QXZ-4A21', service: 'Troca de óleo', status: 'Atenção', due: '05 dez, 2026', mileage: 85000 },
  { vehicle: 'PML-7D55', service: 'Inspeção de freios', status: 'Em andamento', due: '28 nov, 2026', mileage: 215000 },
]
const flow = [
  { hour: '06h', value: 42 }, { hour: '07h', value: 56 }, { hour: '08h', value: 48 }, { hour: '09h', value: 72 },
  { hour: '10h', value: 65 }, { hour: '11h', value: 83 }, { hour: '12h', value: 70 }, { hour: '13h', value: 91 },
  { hour: '14h', value: 78 }, { hour: '15h', value: 88 }, { hour: '16h', value: 62 }, { hour: '17h', value: 74 },
]
const nav = [
  { id: 'Visão geral', icon: LayoutDashboard }, { id: 'Frota', icon: Truck },
  { id: 'Janelas', icon: CalendarDays }, { id: 'Manutenção', icon: Wrench },
]
const pinIcon = L.divIcon({ className: 'vehicle-pin-wrap', html: '<span class="vehicle-pin"><i></i></span>', iconSize: [24, 24], iconAnchor: [12, 12] })

function MapBounds({ vehicles }: { vehicles: Vehicle[] }) {
  const map = useMap()
  useEffect(() => {
    if (vehicles.length) map.fitBounds(vehicles.map((vehicle) => [vehicle.latitude, vehicle.longitude]), { padding: [30, 30], maxZoom: 14 })
  }, [map, vehicles])
  return null
}

function App() {
  const [active, setActive] = useState('Visão geral')
  const [role, setRole] = useState<Role>('Administrador')
  const [vehicles, setVehicles] = useState(initialVehicles)
  const [windows, setWindows] = useState(initialWindows)
  const [maintenance, setMaintenance] = useState(initialMaintenance)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<'vehicle' | 'window' | null>(null)
  const [toast, setToast] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [apiConnected, setApiConnected] = useState(false)
  const canManage = role !== 'Motorista'
  const filteredVehicles = vehicles.filter((vehicle) => `${vehicle.plate} ${vehicle.name} ${vehicle.driver}`.toLowerCase().includes(query.toLowerCase()))
  const alerts = useMemo(() => [
    ...windows.filter((item) => item.status === 'Atrasada').map((item) => ({ title: `Atraso na janela · ${item.vehicle}`, detail: `${item.operation} · ${item.location}`, tone: 'red' })),
    ...vehicles.filter((item) => item.nextServiceMileage - item.mileage <= 1000).map((item) => ({ title: `Revisão próxima · ${item.plate}`, detail: `${(item.nextServiceMileage - item.mileage).toLocaleString('pt-BR')} km para a revisão`, tone: 'amber' })),
  ], [vehicles, windows])

  useEffect(() => {
    let activeRequest = true
    Promise.all([
      apiRequest<Vehicle[]>('/vehicles', role),
      apiRequest<Array<Omit<WindowItem, 'time' | 'duration'> & { scheduledAt: string; durationMinutes: number }>>('/windows', role),
      apiRequest<Array<{ vehicle: string; service: string; status: string; dueDate: string; dueMileage: number }>>('/maintenances', role),
    ]).then(([apiVehicles, apiWindows, apiMaintenance]) => {
      if (!activeRequest) return
      setVehicles(apiVehicles)
      setWindows(apiWindows.map((item) => ({ id: item.id, vehicle: item.vehicle, operation: item.operation, location: item.location, status: item.status, time: new Date(item.scheduledAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), duration: item.durationMinutes })))
      setMaintenance(apiMaintenance.map((item) => ({ vehicle: item.vehicle, service: item.service, status: item.status, due: new Date(`${item.dueDate}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }), mileage: item.dueMileage })))
      setApiConnected(true)
    }).catch(() => {
      if (activeRequest) setApiConnected(false)
    })
    return () => { activeRequest = false }
  }, [role])

  function notify(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2800)
  }

  async function addVehicle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const plate = String(form.get('plate')).toUpperCase()
    if (vehicles.some((vehicle) => vehicle.plate === plate)) { notify('Já existe um ativo com essa placa.'); return }
    const newVehicle = { plate, name: String(form.get('name')), type: String(form.get('type')), status: 'No pátio', driver: String(form.get('driver')), mileage: Number(form.get('mileage')), nextServiceMileage: Number(form.get('nextServiceMileage')), latitude: -23.96, longitude: -46.33 }
    try {
      if (apiConnected) await apiRequest<Vehicle>('/vehicles', role, { method: 'POST', body: JSON.stringify(newVehicle) })
      setVehicles((current) => [...current, newVehicle])
    } catch { notify('Não foi possível salvar na API. Confira a conexão e o acesso.'); return }
    setModal(null)
    notify('Ativo cadastrado na frota.')
  }

  async function addWindow(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const time = String(form.get('time'))
    let newWindow: WindowItem = { vehicle: String(form.get('vehicle')), operation: String(form.get('operation')), location: String(form.get('location')), status: 'Agendada', time, duration: Number(form.get('duration')) }
    try {
      if (apiConnected) {
        const saved = await apiRequest<{ id: number }>('/windows', role, { method: 'POST', body: JSON.stringify({ ...newWindow, scheduledAt: `${new Date().toISOString().slice(0, 10)}T${time}:00`, durationMinutes: newWindow.duration }) })
        newWindow = { ...newWindow, id: saved.id }
      }
      setWindows((current) => [newWindow, ...current])
    } catch { notify('Não foi possível salvar na API. Confira a conexão e o acesso.'); return }
    setModal(null)
    notify('Janela adicionada à programação.')
  }

  async function advanceWindow(index: number) {
    const steps = ['Agendada', 'Em operação', 'Concluída']
    const currentWindow = windows[index]
    const newStatus = steps[(steps.indexOf(currentWindow.status) + 1) % steps.length]
    try {
      if (apiConnected && currentWindow.id) await apiRequest(`/windows/${currentWindow.id}/status`, role, { method: 'PATCH', body: JSON.stringify({ status: newStatus }) })
      setWindows((current) => current.map((item, currentIndex) => currentIndex === index ? { ...item, status: newStatus } : item))
    } catch { notify('Não foi possível atualizar a API. Confira seu papel de acesso.'); return }
    notify('Status da janela atualizado.')
  }

  const title = active === 'Visão geral' ? 'Centro de operações' : active
  const subtitle = active === 'Visão geral' ? 'Acompanhe o fluxo logístico da operação portuária.' : `Acompanhe e gerencie ${active.toLowerCase()} da operação.`

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><Anchor size={20} strokeWidth={2.2} /></div><div><strong>porto<span>log</span></strong><small>LOGÍSTICA INTEGRADA</small></div><button className="close-nav icon-button" onClick={() => setMobileNav(false)} aria-label="Fechar menu"><X size={18} /></button></div>
        <div className="workspace-label">OPERAÇÃO</div>
        <nav className="side-nav" aria-label="Navegação principal">
          {nav.map(({ id, icon: Icon }) => <button key={id} className={`nav-item ${active === id ? 'selected' : ''}`} onClick={() => { setActive(id); setMobileNav(false) }}><Icon size={18} /><span>{id}</span>{id === 'Manutenção' && <span className="nav-count">2</span>}</button>)}
        </nav>
        <div className="sidebar-bottom"><div className="weather"><div className="weather-sun">☀</div><div><strong>24°</strong><small>Santos, SP · Ensolarado</small></div><span className="weather-live" /></div><button className="nav-item settings-item"><Settings2 size={18} /><span>Configurações</span></button><div className="user-profile"><div className="avatar">{role === 'Motorista' ? 'MS' : role === 'Administrador' ? 'RC' : 'OP'}</div><div className="profile-copy"><strong>{role === 'Administrador' ? 'Rafael Costa' : role === 'Motorista' ? 'Marcos Silva' : 'Operador local'}</strong><small>{role}</small></div><ChevronDown size={16} className="profile-chevron" /></div></div>
      </aside>
      {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Fechar menu" />}
      <main className="main-area">
        <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Abrir menu"><Menu size={20} /></button><div className="breadcrumb">Operações <span>/</span> <strong>{active}</strong></div><div className="top-actions"><div className="role-switch"><span>Visualizar como</span><select value={role} onChange={(event) => setRole(event.target.value as Role)} aria-label="Papel de acesso"><option>Administrador</option><option>Operador de pátio</option><option>Motorista</option></select><ChevronDown size={13} /></div><button className="icon-button notification-button" aria-label="Notificações" onClick={() => notify(`${alerts.length} alerta(s) ativo(s)`)}><Bell size={19} /><i /></button><div className="top-avatar">RC</div></div></header>
        <div className="page-content">
          <section className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> TERMINAL DE SANTOS <span className="eyebrow-divider">/</span> TURNO DA MANHÃ</div><h1>{title}</h1><p>{subtitle}</p></div><div className="heading-actions"><div className="date-chip"><CalendarDays size={15} /><span>27 nov, 2026</span><ChevronDown size={14} /></div>{canManage && <button className="primary-button" onClick={() => setModal(active === 'Janelas' ? 'window' : 'vehicle')}><Plus size={16} />{active === 'Janelas' ? 'Nova janela' : 'Novo ativo'}</button>}</div></section>
          {active === 'Visão geral' && <>
            <section className="kpi-grid" aria-label="Indicadores operacionais">
              <article className="kpi-card"><div className="kpi-top"><span>Ativos em operação</span><span className="kpi-icon green"><Truck size={17} /></span></div><div className="kpi-value">{vehicles.filter((vehicle) => vehicle.status === 'Em rota' || vehicle.status === 'No pátio').length}<small> / {vehicles.length}</small></div><div className="kpi-foot"><span className="trend up"><ArrowUpRight size={13} /> 8,2%</span><span>vs. turno anterior</span><div className="mini-bars"><i /><i /><i /><i /><i /><i /><i /></div></div></article>
              <article className="kpi-card"><div className="kpi-top"><span>Tempo médio de espera</span><span className="kpi-icon gold"><Clock3 size={17} /></span></div><div className="kpi-value">32<small> min</small></div><div className="kpi-foot"><span className="trend up"><ArrowDownRight size={13} /> 12,4%</span><span>vs. turno anterior</span><div className="mini-bars warm"><i /><i /><i /><i /><i /><i /><i /></div></div></article>
              <article className="kpi-card"><div className="kpi-top"><span>Ocupação do pátio</span><span className="kpi-icon blue"><Boxes size={17} /></span></div><div className="kpi-value">78<small>%</small></div><div className="kpi-foot"><span className="trend neutral"><span>●</span> meta 85%</span><span>156 / 200 vagas</span><div className="occupancy-track"><i /></div></div></article>
              <article className="kpi-card"><div className="kpi-top"><span>Janelas no turno</span><span className="kpi-icon coral"><Activity size={17} /></span></div><div className="kpi-value">24<small> previstas</small></div><div className="kpi-foot"><span className="trend up"><Check size={12} /> 18 concluídas</span><span>4 em andamento</span><div className="progress-track"><i /></div></div></article>
            </section>
            <section className="overview-grid"><article className="panel map-panel"><div className="panel-heading"><div><h2>Rastreamento da frota</h2><p>Posição dos ativos no terminal</p></div><button className="subtle-button" onClick={() => setActive('Frota')}><MapPin size={14} /> Ver frota <ArrowUpRight size={14} /></button></div><div className="map-frame"><MapContainer center={[-23.96, -46.335]} zoom={13} scrollWheelZoom={false} zoomControl={false}><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><MapBounds vehicles={vehicles} />{vehicles.map((vehicle) => <Marker key={vehicle.plate} position={[vehicle.latitude, vehicle.longitude]} icon={pinIcon}><Popup><strong>{vehicle.name}</strong><br />{vehicle.plate} · {vehicle.status}</Popup></Marker>)}</MapContainer><div className="map-legend"><span><i className="legend-dot green-dot" /> Em rota</span><span><i className="legend-dot amber-dot" /> No pátio</span><span><i className="legend-dot gray-dot" /> Indisponível</span></div><button className="map-expand" aria-label="Abrir mapa" onClick={() => notify('Mapa do terminal · Santos, SP')}><ArrowUpRight size={15} /></button></div><div className="map-footer"><span><i className="live-dot" /> Atualizado agora</span><span>{vehicles.filter((v) => v.status === 'Em rota').length} veículos em movimento</span><span className="map-provider">OpenStreetMap</span></div></article>
              <article className="panel flow-panel"><div className="panel-heading"><div><h2>Fluxo de operações</h2><p>Movimentações por hora</p></div><button className="select-chip">Hoje <ChevronDown size={13} /></button></div><div className="chart-summary"><strong>186</strong><span>movimentações</span><span className="chart-change"><ArrowUpRight size={13} /> 6,8%</span></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={flow} margin={{ top: 8, right: 3, left: -24, bottom: 0 }}><defs><linearGradient id="fillFlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2c8a78" stopOpacity={0.19} /><stop offset="95%" stopColor="#2c8a78" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#e9eeeb" strokeDasharray="3 4" /><XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fill: '#8a9996', fontSize: 10 }} dy={8} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8a9996', fontSize: 10 }} /><Tooltip contentStyle={{ border: '1px solid #e6ece8', borderRadius: 8, fontFamily: 'DM Sans', fontSize: 12 }} formatter={(value) => [`${value} operações`, 'Volume']} /><Area type="monotone" dataKey="value" stroke="#2c8a78" strokeWidth={2.5} fill="url(#fillFlow)" /></AreaChart></ResponsiveContainer></div><div className="chart-foot"><span><i className="chart-legend-dot" /> Operações realizadas</span><span>Última atualização 17:42</span></div></article></section>
            <section className="lower-grid"><article className="panel windows-panel"><div className="panel-heading"><div><h2>Janelas do turno</h2><p>Programação de carga e descarga</p></div><button className="text-button" onClick={() => setActive('Janelas')}>Ver programação <ArrowUpRight size={14} /></button></div><div className="table-wrap"><table><thead><tr><th>HORÁRIO</th><th>VEÍCULO / OPERAÇÃO</th><th>LOCAL</th><th>STATUS</th><th /></tr></thead><tbody>{windows.slice(0, 4).map((item, index) => <tr key={`${item.vehicle}-${item.time}`}><td className="time-cell">{item.time}</td><td><strong className="table-primary">{item.operation}</strong><small className="table-secondary">{item.vehicle}</small></td><td className="location-cell">{item.location}</td><td><Status status={item.status} /></td><td>{canManage && item.status !== 'Concluída' && <button className="row-action" title="Avançar status" onClick={() => advanceWindow(index)}><Check size={14} /></button>}</td></tr>)}</tbody></table></div></article><article className="panel alerts-panel"><div className="panel-heading"><div><h2>Central de alertas</h2><p>Eventos que precisam de atenção</p></div><span className="alert-count">{alerts.length.toString().padStart(2, '0')}</span></div><div className="alert-list">{alerts.length ? alerts.slice(0, 3).map((alert) => <div className="alert-item" key={alert.title}><span className={`alert-symbol ${alert.tone}`}><CircleAlert size={16} /></span><div><strong>{alert.title}</strong><small>{alert.detail}</small></div><span className="alert-time">agora</span></div>) : <div className="empty-alert"><Check size={17} /> Nenhum alerta pendente</div>}</div><button className="all-alerts" onClick={() => setActive('Manutenção')}>Ver todos os alertas <ArrowUpRight size={14} /></button></article></section>
          </>}
          {active === 'Frota' && <section className="panel module-panel"><div className="module-toolbar"><div className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por placa, modelo ou motorista" /></div><span className="result-count">{filteredVehicles.length} ativos</span></div><div className="table-wrap"><table><thead><tr><th>PLACA</th><th>ATIVO</th><th>MOTORISTA</th><th>STATUS</th><th>ODÔMETRO</th><th>PRÓXIMA REVISÃO</th></tr></thead><tbody>{filteredVehicles.map((vehicle) => <tr key={vehicle.plate}><td className="time-cell">{vehicle.plate}</td><td><strong className="table-primary">{vehicle.name}</strong><small className="table-secondary">{vehicle.type}</small></td><td>{vehicle.driver}</td><td><Status status={vehicle.status} /></td><td>{vehicle.mileage.toLocaleString('pt-BR')} km</td><td>{vehicle.nextServiceMileage.toLocaleString('pt-BR')} km</td></tr>)}</tbody></table></div></section>}
          {active === 'Janelas' && <section className="panel module-panel"><div className="module-toolbar"><div className="filter-tabs"><button className="filter-active">Todas <span>{windows.length}</span></button><button>Agendadas</button><button>Em operação</button><button>Atrasadas</button></div><span className="result-count">27 nov, 2026</span></div><div className="table-wrap"><table><thead><tr><th>HORÁRIO</th><th>VEÍCULO / OPERAÇÃO</th><th>LOCAL</th><th>DURAÇÃO</th><th>STATUS</th><th /></tr></thead><tbody>{windows.map((item, index) => <tr key={`${item.vehicle}-${item.time}`}><td className="time-cell">{item.time}</td><td><strong className="table-primary">{item.operation}</strong><small className="table-secondary">{item.vehicle}</small></td><td>{item.location}</td><td>{item.duration} min</td><td><Status status={item.status} /></td><td>{canManage && item.status !== 'Concluída' && <button className="row-action" title="Avançar status" onClick={() => advanceWindow(index)}><Check size={14} /></button>}</td></tr>)}</tbody></table></div></section>}
          {active === 'Manutenção' && <section className="panel module-panel"><div className="maintenance-summary"><div><Wrench size={17} /><strong>{maintenance.length} ordens</strong></div><span>Revisões por quilometragem e prazo</span></div><div className="table-wrap"><table><thead><tr><th>ATIVO</th><th>SERVIÇO</th><th>PRAZO</th><th>ODÔMETRO DA REVISÃO</th><th>STATUS</th></tr></thead><tbody>{maintenance.map((item) => <tr key={`${item.vehicle}-${item.service}`}><td className="time-cell">{item.vehicle}</td><td><strong className="table-primary">{item.service}</strong></td><td>{item.due}</td><td>{item.mileage.toLocaleString('pt-BR')} km</td><td><Status status={item.status} /></td></tr>)}</tbody></table></div></section>}
          <footer className="page-footer"><span>PortoLog <i>·</i> Sistema de gestão logística</span><span><Gauge size={13} /> {apiConnected ? 'API conectada' : 'Modo demonstração'} <i className="live-dot" /></span></footer>
        </div>
      </main>
      {modal && <div className="modal-backdrop" onClick={() => setModal(null)}><section className="dialog" onClick={(event) => event.stopPropagation()}><div className="dialog-heading"><div><span className="dialog-kicker">CADASTRO OPERACIONAL</span><h2>{modal === 'vehicle' ? 'Novo ativo' : 'Agendar janela'}</h2></div><button className="icon-button" onClick={() => setModal(null)} aria-label="Fechar"><X size={18} /></button></div><form onSubmit={modal === 'vehicle' ? addVehicle : addWindow} className="dialog-form">{modal === 'vehicle' ? <><label>Placa<input name="plate" placeholder="ABC-1D23" required maxLength={8} /></label><label>Modelo do veículo<input name="name" placeholder="Ex.: Volvo FH 540" required /></label><label>Tipo de ativo<select name="type"><option>Cavalo mecânico</option><option>Caminhão basculante</option><option>Minerador</option><option>Embarcação</option></select></label><label>Motorista responsável<input name="driver" placeholder="Nome completo" required /></label><div className="form-row"><label>Odômetro atual<input name="mileage" type="number" min="0" defaultValue="0" required /></label><label>Revisão em (km)<input name="nextServiceMileage" type="number" min="0" defaultValue="10000" required /></label></div></> : <><label>Veículo<select name="vehicle">{vehicles.map((vehicle) => <option key={vehicle.plate}>{vehicle.plate}</option>)}</select></label><label>Tipo de operação<input name="operation" placeholder="Carga, descarga, inspeção..." required /></label><label>Local no terminal<input name="location" placeholder="Píer, portão ou pátio" required /></label><div className="form-row"><label>Horário<input name="time" type="time" defaultValue="10:00" required /></label><label>Duração estimada (min)<input name="duration" type="number" min="1" defaultValue="45" required /></label></div></>}<div className="dialog-actions"><button type="button" className="cancel-button" onClick={() => setModal(null)}>Cancelar</button><button type="submit" className="primary-button"><Plus size={15} />{modal === 'vehicle' ? 'Cadastrar ativo' : 'Agendar janela'}</button></div></form></section></div>}
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </div>
  )
}

function Status({ status }: { status: string }) {
  const tone = status === 'Em rota' || status === 'Em operação' || status === 'Concluída' ? 'green' : status === 'Atrasada' || status === 'Atenção' ? 'red' : status === 'Manutenção' || status === 'Em andamento' ? 'blue' : 'amber'
  return <span className={`status status-${tone}`}><i />{status}</span>
}

export default App