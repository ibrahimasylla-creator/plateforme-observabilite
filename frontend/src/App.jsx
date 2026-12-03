import React, { useState, useEffect } from 'react'
import Navbar from './components/Navbar.jsx'
import OrdersView from './components/OrdersView.jsx'
import TracesView from './components/TracesView.jsx'
import BenchmarkView from './components/BenchmarkView.jsx'
import { executeOrderFlow, fetchOrdersHistory, fetchUsers, createUser } from './services/apiClient.js'

const PLACEHOLDER_USER = { id: '', name: 'Chargement des clients...' }

const EXTERNAL_TOOLS = [
  { name: 'Jaeger UI', port: ':16686', url: 'http://localhost:16686', color: 'bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100' },
  { name: 'Grafana', port: ':3000', url: 'http://localhost:3000/d/obs-microservices/plateforme-observabilite-microservices?from=now-15m&to=now&refresh=5s', color: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100' },
  { name: 'Prometheus', port: ':9095', url: 'http://localhost:9095/targets', color: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100' },
  { name: 'OpenSearch', port: ':5602', url: 'http://localhost:5602/app/data-explorer/discover', color: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100' },
  { name: 'Kibana (ELK)', port: ':5601', url: 'http://localhost:5601/app/discover', color: 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100' },
  { name: 'Swagger API', port: ':4000', url: 'http://localhost:4000/api/docs', color: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
]

const PIPELINE_NODES = [
  { id: 'gateway', label: 'API Gateway', port: ':4000', role: 'W3C Trace Context' },
  { id: 'orders', label: 'Orders Service', port: ':4002', role: 'Orchestration' },
  { id: 'users', label: 'Users Service', port: ':4001', role: 'Validation Client' },
  { id: 'payments', label: 'Payments Service', port: ':4003', role: 'Transaction' },
  { id: 'postgres', label: 'PostgreSQL 16', port: ':5433', role: 'Persistance Prisma' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('orders')
  const [activeStack, setActiveStack] = useState('ELK')

  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(PLACEHOLDER_USER)
  const [history, setHistory] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [copiedTrace, setCopiedTrace] = useState(false)

  useEffect(() => {
    fetchOrdersHistory().then((orders) => {
      if (orders.length > 0) setHistory(orders)
    })
    fetchUsers().then((dbUsers) => {
      if (dbUsers.length > 0) {
        setUsers(dbUsers)
        setSelectedUser(dbUsers[0])
      } else {
        setSelectedUser({ id: '', name: 'Aucun client en base (créez-en un)' })
      }
    })
  }, [])

  const handleAddUser = async (newUser) => {
    const savedUser = await createUser(newUser)
    setUsers((prev) => [...prev, savedUser])
    setSelectedUser(savedUser)
  }

  const handleSendOrder = async (payload) => {
    if (!selectedUser?.id) return
    setIsLoading(true)
    const result = await executeOrderFlow({
      user: selectedUser,
      ...payload,
    })
    setHistory((prev) => [result, ...prev])
    setIsLoading(false)
  }

  const handleRunBatch = async (count, payload) => {
    if (!selectedUser?.id) return
    setIsLoading(true)
    for (let i = 0; i < count; i++) {
      const result = await executeOrderFlow({
        user: selectedUser,
        ...payload,
        scenarioConfig: {
          ...payload.scenarioConfig,
          id: `ST05 · ${payload.scenarioConfig.id}`,
        },
      })
      setHistory((prev) => [result, ...prev])
    }
    setIsLoading(false)
  }

  const total = history.length
  const errors = history.filter((h) => !h.success).length
  const errorRate = total ? Math.round((errors / total) * 100) : 0
  const avgLatency = total
    ? Math.round(history.reduce((sum, h) => sum + h.durationMs, 0) / total)
    : 0

  const lastOrder = history[0] || null
  const lastTraceId = lastOrder?.traceId || ''

  const handleCopyTraceId = () => {
    if (!lastTraceId) return
    navigator.clipboard.writeText(lastTraceId)
    setCopiedTrace(true)
    setTimeout(() => setCopiedTrace(false), 2000)
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/70">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeStack={activeStack}
        setActiveStack={setActiveStack}
        traceCount={total}
      />

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 flex-1">
        {/* Barre d'accès direct aux outils d'observabilité (pratique en partage d'écran) */}
        <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Écosystème Observabilité :
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {EXTERNAL_TOOLS.map((tool) => (
              <a
                key={tool.name}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition ${tool.color}`}
              >
                <span>{tool.name}</span>
                <span className="opacity-70 font-mono text-[11px]">{tool.port}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>

        {/* Cartes KPI principales */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 shadow-sm">
            <span className="text-xs text-slate-500">Requêtes totales</span>
            <div className="text-2xl font-bold text-slate-900 mt-1">{total}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 shadow-sm">
            <span className="text-xs text-slate-500">Taux d&apos;erreur</span>
            <div className={`text-2xl font-bold mt-1 ${errorRate > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              {errorRate} %
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 shadow-sm">
            <span className="text-xs text-slate-500">Latence moyenne</span>
            <div className="text-2xl font-bold text-slate-900 mt-1">{avgLatency} ms</div>
          </div>
        </div>

        {/* Topologie Microservices Live & Corrélation rapide */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Topologie Microservices Instrumentée (OpenTelemetry SDK)
              </span>
              {isLoading && (
                <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-indigo-100 text-indigo-700 animate-pulse">
                  Propagation Trace W3C en cours...
                </span>
              )}
            </div>

            {lastTraceId && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyTraceId}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono transition"
                  title="Copier le TraceID complet pour OpenSearch / Kibana"
                >
                  <span>TraceID: {lastTraceId.slice(0, 14)}…</span>
                  <span className="font-sans font-semibold text-indigo-600">
                    {copiedTrace ? '✓ Copié' : 'Copier'}
                  </span>
                </button>
                <a
                  href={`http://localhost:16686/trace/${lastTraceId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition shadow-sm"
                >
                  <span>Voir la trace dans Jaeger</span>
                  <span>↗</span>
                </a>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PIPELINE_NODES.map((node, idx) => {
              const isSlow = lastOrder && lastOrder.durationMs > 1500 && node.id === 'payments'
              const isFailed = lastOrder && !lastOrder.success && node.id === 'payments'
              const ringStyle = isLoading
                ? 'border-indigo-400 bg-indigo-50/70 animate-pulse'
                : isFailed
                  ? 'border-rose-300 bg-rose-50/60'
                  : isSlow
                    ? 'border-amber-300 bg-amber-50/60'
                    : 'border-slate-200 bg-slate-50/60'

              return (
                <div
                  key={node.id}
                  className={`relative rounded-xl border px-3 py-2.5 transition-all ${ringStyle}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-slate-400">0{idx + 1}</span>
                    <span className="text-[11px] font-mono font-semibold text-slate-600">{node.port}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5 truncate">{node.label}</div>
                  <div className="text-[11px] text-slate-500 truncate">{node.role}</div>
                </div>
              )
            })}
          </div>
        </div>

        {activeTab === 'orders' && (
          <OrdersView
            users={users}
            selectedUser={selectedUser}
            setSelectedUser={setSelectedUser}
            onAddUser={handleAddUser}
            onSendOrder={handleSendOrder}
            onRunBatch={handleRunBatch}
            isLoading={isLoading}
            lastOrder={lastOrder}
            onOpenTraces={() => setActiveTab('traces')}
          />
        )}

        {activeTab === 'traces' && <TracesView history={history} />}

        {activeTab === 'benchmark' && <BenchmarkView />}
      </main>
    </div>
  )
}