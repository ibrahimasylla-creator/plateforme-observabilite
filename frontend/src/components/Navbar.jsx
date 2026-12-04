import React, { useState } from 'react'
import { Activity, ChevronDown, ExternalLink } from 'lucide-react'

export default function Navbar({
  activeTab,
  setActiveTab,
  activeStack,
  setActiveStack,
  traceCount,
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  const kibanaUrl = import.meta.env.VITE_KIBANA_URL || 'http://localhost:5601/app/discover'
  const opensearchUrl = import.meta.env.VITE_OPENSEARCH_DASHBOARDS_URL || 'http://localhost:5602/app/data-explorer/discover'

  const externalTools = [
    { name: 'Kibana (Logs ELK)', url: kibanaUrl },
    { name: 'OpenSearch Dashboards', url: opensearchUrl },
    { name: 'Grafana (Métriques)', url: import.meta.env.VITE_GRAFANA_URL || 'http://localhost:3000' },
    { name: 'Prometheus', url: import.meta.env.VITE_PROMETHEUS_URL || 'http://localhost:9095' },
    { name: 'Jaeger (Traces)', url: import.meta.env.VITE_JAEGER_URL || 'http://localhost:16686' },
  ]

  const tabs = [
    { id: 'orders', label: 'Commandes & Tests' },
    { id: 'traces', label: `Traces & Logs (${traceCount})` },
    { id: 'benchmark', label: 'Comparatif ELK / OpenSearch' },
  ]

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 tracking-tight block leading-none">
                ObservaLab
              </span>
              <span className="text-[11px] text-slate-500">
                Supervision &amp; Tracing Distribué
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="bg-slate-100 p-1 rounded-lg flex text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveStack('ELK')}
                className={`px-3 py-1 rounded-md transition flex items-center gap-1.5 ${
                  activeStack === 'ELK'
                    ? 'bg-pink-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${activeStack === 'ELK' ? 'bg-white' : 'bg-transparent'}`} />
                ELK
              </button>
              <button
                type="button"
                onClick={() => setActiveStack('OPENSEARCH')}
                className={`px-3 py-1 rounded-md transition flex items-center gap-1.5 ${
                  activeStack === 'OPENSEARCH'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${activeStack === 'OPENSEARCH' ? 'bg-white' : 'bg-transparent'}`} />
                OpenSearch
              </button>
            </div>

            <a
              href={activeStack === 'ELK' ? kibanaUrl : opensearchUrl}
              target="_blank"
              rel="noreferrer"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                activeStack === 'ELK'
                  ? 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
              }`}
              title="Ouvrir l'interface de la stack sélectionnée"
            >
              <span className={`w-2 h-2 rounded-full ${activeStack === 'ELK' ? 'bg-pink-500' : 'bg-indigo-500'}`} />
              {activeStack === 'ELK' ? 'Ouvrir Kibana' : 'Ouvrir OpenSearch'}
              <ExternalLink className="w-3 h-3" />
            </a>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition"
              >
                Outils
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-20">
                    <div className="px-3 py-1.5 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                      Interfaces Externes
                    </div>
                    {externalTools.map((tool) => (
                      <a
                        key={tool.name}
                        href={tool.url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition"
                      >
                        <span>{tool.name}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      </a>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <nav className="flex gap-6 -mb-px">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 text-sm font-medium border-b-2 transition ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
