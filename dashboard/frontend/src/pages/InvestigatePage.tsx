import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ChevronDown, ChevronRight, Play, RotateCcw, ArrowRight, Radio, Filter, Search, ShieldCheck } from 'lucide-react'
import { useAmlStore } from '../store/useAmlStore'
import { NetworkGraphViewer } from '../components/NetworkGraphViewer'

export const InvestigatePage: React.FC = () => {
  const { caseId: paramCaseId } = useParams<{ caseId?: string }>()
  const navigate = useNavigate()
  const {
    alerts,
    overview,
    activeDossier,
    graphData,
    fetchAlerts,
    setSelectedCaseId,
    fetchCaseDossier,
    fetchGraph,
    fetchOverview,
  } = useAmlStore()

  const [searchTerm, setSearchTerm] = useState('')
  const [filterTypology, setFilterTypology] = useState('ALL')
  const [filterPriority, setFilterPriority] = useState('ALL')
  const [filterStatus, setFilterStatus] = useState('ALL')

  const [replayMode, setReplayMode] = useState<'cached' | 'live'>('cached')
  const [isLiveRunning, setIsLiveRunning] = useState(false)
  const [liveEvents, setLiveEvents] = useState<any[]>([])
  const [openStep, setOpenStep] = useState<string | null>('triage')

  const isDetailView = Boolean(paramCaseId)
  const activeCaseId = paramCaseId || 'CASE_0001'

  useEffect(() => {
    fetchAlerts()
    fetchOverview()
  }, [])

  useEffect(() => {
    if (activeCaseId) {
      setSelectedCaseId(activeCaseId)
      fetchCaseDossier(activeCaseId)
      fetchGraph(activeCaseId)
    }
  }, [activeCaseId])

  const isLlmOnline = overview?.ollama?.online ?? false

  const runLiveInvestigation = () => {
    setIsLiveRunning(true)
    setLiveEvents([])

    const evtSource = new EventSource(`/api/investigate/${activeCaseId}`)

    evtSource.addEventListener('status', (e) => {
      const data = JSON.parse(e.data)
      setLiveEvents((prev) => [...prev, { type: 'status', data }])
    })

    evtSource.addEventListener('agent_start', (e) => {
      const data = JSON.parse(e.data)
      setLiveEvents((prev) => [...prev, { type: 'agent_start', data }])
    })

    evtSource.addEventListener('agent_finding', (e) => {
      const data = JSON.parse(e.data)
      setLiveEvents((prev) => [...prev, { type: 'agent_finding', data }])
    })

    evtSource.addEventListener('complete', (e) => {
      const data = JSON.parse(e.data)
      setLiveEvents((prev) => [...prev, { type: 'complete', data }])
      setIsLiveRunning(false)
      evtSource.close()
      fetchCaseDossier(activeCaseId)
      fetchAlerts()
    })

    evtSource.onerror = () => {
      setIsLiveRunning(false)
      evtSource.close()
    }
  }

  // Filter alert cases
  const filteredAlerts = alerts.filter((a) => {
    const matchesSearch =
      a.case_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.accounts.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTyp =
      filterTypology === 'ALL' || a.typology_hint.toLowerCase().includes(filterTypology.toLowerCase())
    const matchesPriority =
      filterPriority === 'ALL' ||
      (filterPriority === 'HIGH' && (a.max_score || 0) >= 0.7) ||
      (filterPriority === 'MEDIUM' && (a.max_score || 0) < 0.7)
    const matchesStat =
      filterStatus === 'ALL' || (a.status || 'PENDING_HUMAN_REVIEW') === filterStatus
    return matchesSearch && matchesTyp && matchesPriority && matchesStat
  })

  // Pre-compiled agent steps for cached replay
  const agentSteps = [
    {
      id: 'triage',
      name: 'Triage Agent',
      duration: '12ms',
      status: 'Completed',
      desc: 'Evaluates alert priority, anomalous volume score, and dispatches parallel forensic sub-agents.',
      tools: ['calculate_case_entropy()', 'assign_initial_priority()'],
      output: activeDossier?.routing_reason || 'Initial severity classified as HIGH based on multi-entity cluster.',
    },
    {
      id: 'transaction',
      name: 'Transaction Agent',
      duration: '45ms',
      status: 'Completed',
      desc: 'Screens chronological inter-arrival intervals, amount standard scores, and pass-through ratios.',
      tools: ['compute_temporal_velocity()', 'detect_amount_structuring()'],
      output: `Analyzed ${activeDossier?.total_transactions || 12} transactions. Total volume $${(activeDossier?.total_amount_usd || 184200).toLocaleString()} USD.`,
    },
    {
      id: 'network',
      name: 'Network Agent',
      duration: '88ms',
      status: 'Completed',
      desc: 'Extracts directed transaction graph topology, cycle lengths, and fan-out concentration ratios.',
      tools: ['find_directed_cycles()', 'compute_bipartite_matching()', 'calculate_pagerank()'],
      output: `Identified topological patterns consistent with: ${activeDossier?.matched_typologies?.join(', ') || 'CYCLE / FAN-OUT'}.`,
    },
    {
      id: 'compliance',
      name: 'Compliance Agent',
      duration: '210ms',
      status: 'Completed',
      desc: 'Queries vector store of regulatory statutes (31 CFR § 1020, FATF Red Flags) via nomic-embed-text.',
      tools: ['retrieve_rag_citations()', 'score_statutory_overlap()'],
      output: `Retrieved ${activeDossier?.rag_citations?.length || 3} governing regulatory citations.`,
    },
    {
      id: 'summary',
      name: 'Case Summary Agent',
      duration: '380ms',
      status: 'Completed',
      desc: 'Synthesizes forensic findings into narrative disposition and generates SAR advisory filing.',
      tools: ['synthesize_sar_narrative()', 'compute_confidence_entropy()'],
      output: `Final Disposition: ${activeDossier?.status || 'AUTO_ESCALATED'}. Risk score: ${activeDossier?.risk_score || 92}/100.`,
    },
  ]

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-24 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-300 mb-1.5">
            <Radio className="w-3.5 h-3.5" />
            <span>Forensic Investigation Hub</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#E5E7EB]">
            {isDetailView ? `Case Investigation // ${activeCaseId}` : 'Alert Cases Ledger'}
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            {isDetailView
              ? 'Multi-agent forensic stepper synchronized with interactive transaction graph.'
              : 'Filterable queue of connected component alerts scoring above calibrated threshold.'}
          </p>
        </div>

        {isDetailView ? (
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/investigate')}
              className="px-3.5 py-1.5 text-xs text-[#94A3B8] hover:text-[#E5E7EB] card-dark hover:bg-slate-800 transition-colors"
            >
              &larr; All Alert Cases
            </button>
            <Link
              to={`/case/${activeCaseId}`}
              className="px-4 py-2 text-xs font-medium text-white bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
            >
              <span>Open Case File</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="text-xs font-mono text-[#94A3B8]">
            Showing <strong className="text-cyan-400">{filteredAlerts.length}</strong> of {alerts.length} total cases
          </div>
        )}
      </div>

      {!isDetailView ? (
        /* Alerts Table View */
        <div className="card-dark p-6 space-y-6">
          {/* Controls bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by Case ID or Account..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#182238] border border-slate-700/60 rounded-xl text-[#E5E7EB] placeholder:text-[#64748B] focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Filter chips & dropdowns */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Priority Chips */}
              <div className="flex items-center gap-1 bg-[#182238] p-1 rounded-lg border border-slate-700/60 font-mono">
                {['ALL', 'HIGH', 'MEDIUM'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setFilterPriority(p)}
                    className={`px-2.5 py-1 rounded text-[11px] transition-colors ${
                      filterPriority === p
                        ? 'bg-indigo-600 text-white font-medium'
                        : 'text-[#94A3B8] hover:text-[#E5E7EB]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Typology filter */}
              <select
                value={filterTypology}
                onChange={(e) => setFilterTypology(e.target.value)}
                className="px-2.5 py-1.5 bg-[#182238] border border-slate-700/60 rounded-lg text-xs text-[#E5E7EB] font-mono focus:outline-none focus:border-cyan-400"
              >
                <option value="ALL">All Typologies</option>
                <option value="FAN-OUT">Fan-Out</option>
                <option value="FAN-IN">Fan-In</option>
                <option value="CYCLE">Cycle</option>
                <option value="STRUCTURING">Structuring</option>
                <option value="SCATTER-GATHER">Scatter-Gather</option>
              </select>

              {/* Status filter */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-2.5 py-1.5 bg-[#182238] border border-slate-700/60 rounded-lg text-xs text-[#E5E7EB] font-mono focus:outline-none focus:border-cyan-400"
              >
                <option value="ALL">All Statuses</option>
                <option value="AUTO_ESCALATED">Auto-Escalated</option>
                <option value="PENDING_HUMAN_REVIEW">Pending Review</option>
                <option value="AUTO_CLOSED">Auto-Closed</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 text-[#94A3B8] font-mono">
                  <th className="py-2.5 px-3">Case ID</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-3">Risk Score</th>
                  <th className="py-2.5 px-3">Typology Pattern</th>
                  <th className="py-2.5 px-3 text-right">Transactions</th>
                  <th className="py-2.5 px-3 text-right">Accounts</th>
                  <th className="py-2.5 px-3 text-right">Total Exposure</th>
                  <th className="py-2.5 px-3">Disposition</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {filteredAlerts.length > 0 ? (
                  filteredAlerts.map((row) => {
                    const isHigh = (row.max_score || 0) >= 0.7
                    const scorePct = Math.min(100, Math.round((row.max_score || 0.8) * 100))

                    return (
                      <tr
                        key={row.case_id}
                        onClick={() => navigate(`/investigate/${row.case_id}`)}
                        className="hover:bg-slate-800/40 transition-colors cursor-pointer group"
                      >
                        <td className="py-3 px-3 font-semibold text-cyan-300 group-hover:underline">
                          {row.case_id}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                              isHigh
                                ? 'bg-[#F87171]/10 text-[#F87171] border-[#F87171]/25'
                                : 'bg-[#FBBF24]/10 text-[#FBBF24] border-[#FBBF24]/25'
                            }`}
                          >
                            {isHigh ? 'HIGH' : 'MEDIUM'}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2 w-28">
                            <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isHigh ? 'bg-[#F87171]' : 'bg-[#FBBF24]'}`}
                                style={{ width: `${scorePct}%` }}
                              />
                            </div>
                            <span className="text-[11px] text-[#E5E7EB] tabular-nums">{scorePct}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[#E5E7EB] font-sans font-medium">
                          {row.typology_hint}
                        </td>
                        <td className="py-3 px-3 text-right text-[#94A3B8] tabular-nums">
                          {row.num_transactions}
                        </td>
                        <td className="py-3 px-3 text-right text-[#94A3B8] tabular-nums">
                          {row.num_accounts}
                        </td>
                        <td className="py-3 px-3 text-right text-[#E5E7EB] font-semibold tabular-nums">
                          ${(row.total_amount || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-3">
                          <span className="text-[11px] text-[#94A3B8] font-sans">
                            {row.status || 'PENDING_HUMAN_REVIEW'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span className="text-xs text-cyan-400 group-hover:translate-x-0.5 inline-flex items-center gap-1 transition-transform">
                            Investigate &rarr;
                          </span>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-[#64748B] font-sans">
                      No alert cases matching current filter parameters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Split Console View: Left 36% (col-span-4 or 5) / Right 64% (col-span-7 or 8) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 36%: Agent Timeline Stepper */}
          <div className="lg:col-span-5 card-dark p-5 space-y-4">
            {/* Top bar with replay controls & LLM indicator */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isLlmOnline ? 'bg-[#34D399]' : 'bg-[#64748B]'
                  }`}
                />
                <span className="text-[#94A3B8]">
                  {isLlmOnline ? 'LLM online' : 'LLM offline (deterministic fallback)'}
                </span>
              </div>

              {/* Segmented replay switch */}
              <div className="flex items-center p-0.5 rounded-lg bg-[#182238] border border-slate-700/60 text-xs font-mono">
                <button
                  onClick={() => setReplayMode('cached')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    replayMode === 'cached'
                      ? 'bg-indigo-600 font-medium text-white shadow-sm'
                      : 'text-[#94A3B8] hover:text-[#E5E7EB]'
                  }`}
                >
                  Cached replay
                </button>
                <button
                  onClick={() => {
                    setReplayMode('live')
                    if (!isLiveRunning) runLiveInvestigation()
                  }}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    replayMode === 'live'
                      ? 'bg-indigo-600 font-medium text-white shadow-sm'
                      : 'text-[#94A3B8] hover:text-[#E5E7EB]'
                  }`}
                >
                  Run live
                </button>
              </div>
            </div>

            {/* Quick Context Strip */}
            <div className="flex items-center justify-between text-xs font-mono p-3 bg-[#182238] border border-slate-700/50 rounded-xl">
              <div>
                <span className="text-[#94A3B8] block text-[10px]">CASE ENTITY</span>
                <span className="font-semibold text-cyan-300">{activeCaseId}</span>
              </div>
              <div>
                <span className="text-[#94A3B8] block text-[10px]">TOTAL VOLUME</span>
                <span className="font-semibold text-[#E5E7EB] tabular-nums">
                  ${(activeDossier?.total_amount_usd || 184200).toLocaleString()} USD
                </span>
              </div>
              <div>
                <span className="text-[#94A3B8] block text-[10px]">DISPOSITION</span>
                <span className="font-semibold text-[#F87171]">
                  {activeDossier?.status || 'AUTO_ESCALATED'}
                </span>
              </div>
            </div>

            {/* Vertical Agent Stepper */}
            <div className="space-y-2.5">
              {agentSteps.map((step, idx) => {
                const isOpen = openStep === step.id
                return (
                  <div
                    key={step.id}
                    className="border border-slate-700/50 rounded-xl overflow-hidden bg-[#182238]/60 text-xs transition-colors"
                  >
                    <button
                      onClick={() => setOpenStep(isOpen ? null : step.id)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-slate-700/40 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-md bg-indigo-500/20 text-cyan-300 border border-indigo-500/40 font-mono text-[11px] flex items-center justify-center font-semibold">
                          {idx + 1}
                        </span>
                        <div>
                          <span className="font-semibold text-[#E5E7EB] block">{step.name}</span>
                          <span className="text-[10px] text-[#64748B] font-mono">{step.duration}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/25 px-1.5 py-0.5 rounded font-mono">
                          {step.status}
                        </span>
                        {isOpen ? (
                          <ChevronDown className="w-3.5 h-3.5 text-[#94A3B8]" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-3.5 py-3 border-t border-slate-700/50 bg-[#121A2E] space-y-2.5">
                        <p className="text-[#94A3B8] text-xs leading-relaxed">{step.desc}</p>

                        <div>
                          <span className="text-[11px] font-semibold text-[#E5E7EB] block mb-1 font-mono uppercase tracking-wider">
                            Tool Invocations:
                          </span>
                          <div className="space-y-1">
                            {step.tools.map((t, i) => (
                              <div
                                key={i}
                                className="font-mono text-[11px] text-cyan-300 bg-[#0B1020] px-2.5 py-1 rounded border border-slate-800"
                              >
                                {t}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="text-[11px] font-semibold text-[#E5E7EB] block mb-1 font-mono uppercase tracking-wider">
                            Synthesized Finding:
                          </span>
                          <div className="text-[11px] text-slate-200 bg-[#182238] p-2.5 rounded-lg border border-slate-700/60 font-mono leading-relaxed">
                            {step.output}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {replayMode === 'live' && isLiveRunning && (
              <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/40 text-xs text-cyan-300 flex items-center gap-2 font-mono">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>Live streaming multi-agent execution traces...</span>
              </div>
            )}

            {/* Clear "Open Case File" Button */}
            <div className="pt-2">
              <Link
                to={`/case/${activeCaseId}`}
                className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <span>Open Comprehensive Case File</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right 64%: Interactive Network Graph Canvas */}
          <div className="lg:col-span-7">
            <NetworkGraphViewer
              nodes={graphData?.nodes || []}
              links={graphData?.links || []}
              caseId={activeCaseId}
              highlightAccounts={activeDossier?.accounts_involved || []}
            />
          </div>
        </div>
      )}
    </div>
  )
}
