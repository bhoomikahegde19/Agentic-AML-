import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Database, Cpu, ShieldAlert, Zap, Network, BookOpen, Scale, FileText, CheckCircle2, UserCheck, Layers, GitBranch, Terminal } from 'lucide-react'

interface BlockItem {
  id: string
  label: string
  sublabel: string
  tier: string
  description: string
  tools: string[]
  sample_output?: string
}

export const ArchitecturePage: React.FC = () => {
  const [blocks, setBlocks] = useState<BlockItem[]>([])
  const [selectedBlock, setSelectedBlock] = useState<BlockItem | null>(null)

  useEffect(() => {
    fetch('/api/architecture')
      .then((res) => res.json())
      .then((data) => {
        if (data.diagram_blocks) {
          setBlocks(data.diagram_blocks)
          setSelectedBlock(data.diagram_blocks[0])
        }
      })
      .catch((e) => console.error(e))
  }, [])

  // Architecture pipeline stages categorized into 3 color-coded tiers
  const stages = [
    { id: 'l1_dataset', name: 'Dataset Ingestion', sub: 'IBM AML HI-Small Stream', group: 'detection' },
    { id: 'l1_prep', name: 'Data Preparation', sub: 'Temporal split & past-only features', group: 'detection' },
    { id: 'l3_detection', name: 'ML & Graph Detection', sub: 'XGBoost & GraphSAGE ensemble', group: 'detection' },
    { id: 'l3_alert', name: 'Suspicious Alert Trigger', sub: 'Calibrated threshold component', group: 'detection' },
    { id: 'l4_triage', name: 'Triage Agent', sub: 'Entropy score & prioritization', group: 'agentic' },
    {
      id: 'parallel_investigation',
      name: 'Parallel Forensic Agents',
      sub: 'Concurrent evaluation',
      group: 'agentic',
      parallel: [
        { id: 'l4_tx_agent', name: 'Transaction Agent', sub: 'Velocity & structuring profiling', group: 'agentic' },
        { id: 'l4_net_agent', name: 'Network Agent', sub: 'Cycles, PageRank & fan-out analysis', group: 'agentic' },
      ],
    },
    { id: 'rag_engine', name: 'RAG Compliance Retrieval', sub: 'Vector store of AML statutes', group: 'agentic' },
    { id: 'l4_comp_agent', name: 'AML Compliance Agent', sub: 'Statute mapping & rules.yaml check', group: 'agentic' },
    { id: 'l4_summary', name: 'Case Summary Agent', sub: 'SAR synthesis & confidence score', group: 'agentic' },
    { id: 'confidence_check', name: 'Confidence & Doubt Router', sub: 'Automated vs human triage queue', group: 'oversight' },
    { id: 'final_decision', name: 'Human Compliance Officer', sub: 'Adjudication & persistent audit trail', group: 'oversight' },
  ]

  const getGroupBadge = (group: string) => {
    switch (group) {
      case 'detection':
        return { label: 'Detection Pipeline', color: 'text-cyan-400 bg-cyan-950/40 border-cyan-800/50' }
      case 'agentic':
        return { label: 'Agentic Investigation', color: 'text-indigo-400 bg-indigo-950/40 border-indigo-800/50' }
      case 'oversight':
        return { label: 'Human Oversight', color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/50' }
      default:
        return { label: 'Core Component', color: 'text-slate-400 bg-slate-800 border-slate-700' }
    }
  }

  const handleSelect = (stageId: string) => {
    const matched = blocks.find((b) => b.id === stageId || b.id.toLowerCase().includes(stageId.toLowerCase()))
    if (matched) {
      setSelectedBlock(matched)
    } else {
      setSelectedBlock({
        id: stageId,
        label: stageId.replace(/_/g, ' ').toUpperCase(),
        sublabel: 'Pipeline Component',
        tier: 'CORE PIPELINE',
        description: 'Component handling chronological transaction sequences, feature extraction, or multi-agent reasoning.',
        tools: ['Deterministic toolset', 'Graph algorithms', 'Local LLM'],
      })
    }
  }

  const techStacks = [
    {
      category: 'Data & Feature Engineering',
      items: [
        { name: 'KaggleHub IBM AML', desc: 'HI-Small transaction and laundering pattern ground-truth ingestion.' },
        { name: 'Past-Only Rolling Windows', desc: 'Strict anti-leakage temporal rolling counters (1h/24h) and z-scores.' },
        { name: 'NetworkX & Graph Builder', desc: 'Directed weighted transaction graph with topological cycle detection.' },
      ],
    },
    {
      category: 'Detection Models & Explainability',
      items: [
        { name: 'Cost-Sensitive XGBoost', desc: 'Class-imbalance tuned gradient boosted decision trees (scale_pos_weight = 104.2).' },
        { name: 'PyTorch Geometric GraphSAGE', desc: 'Multi-layer neighborhood inductive edge embeddings.' },
        { name: 'SHAP Explainability', desc: 'Additive feature attribution for local and global model transparency.' },
      ],
    },
    {
      category: 'Agent Orchestration & RAG',
      items: [
        { name: 'Multi-Agent State Graph', desc: 'Deterministic tool-augmented parallel sub-agents with fallback narrator.' },
        { name: 'ChromaDB & nomic-embed-text', desc: 'Dense vector retrieval across 20+ regulatory statutes and FATF red flags.' },
        { name: 'ReportLab PDF Generator', desc: 'Automated SAR dossier generation and SQLite compliance audit trail.' },
      ],
    },
  ]

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-24">
      {/* Header */}
      <div className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182238] border border-slate-700/60 text-xs font-mono text-cyan-300 mb-4">
          <Layers className="w-3.5 h-3.5" />
          <span>Four-Layer Architecture</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#E5E7EB] mb-3">
          System Architecture
        </h1>
        <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          Four-tier pipeline orchestrating chronological data preparation, hybrid tabular-graph anomaly detection, parallel multi-agent forensics, grounded regulatory retrieval, and human-in-the-loop governance.
        </p>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t border-slate-800/80 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span className="text-slate-300">Detection Pipeline</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            <span className="text-slate-300">Agentic Investigation</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="text-slate-300">Human Oversight</span>
          </div>
        </div>
      </div>

      {/* Main Flow Diagram & Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-24">
        {/* Left 7 cols: SVG Flow Diagram */}
        <div className="lg:col-span-7 card-dark p-6">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-800">
            <span className="text-xs font-mono text-[#94A3B8] uppercase">End-to-End Execution Flow</span>
            <span className="text-xs font-mono text-cyan-400">11 Verified Stages</span>
          </div>

          <div className="space-y-3">
            {stages.map((stage, idx) => {
              const badge = getGroupBadge(stage.group)

              if (stage.parallel) {
                return (
                  <div key={stage.id} className="relative py-1">
                    <div className="text-[11px] font-mono text-indigo-400 mb-1.5 flex items-center justify-between">
                      <span>Concurrent Forensic Tier</span>
                      <span className="text-[10px] bg-indigo-950/60 text-indigo-300 border border-indigo-800/50 px-2 py-0.5 rounded">
                        Parallel Sub-Agents
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {stage.parallel.map((p) => {
                        const isSelected = selectedBlock?.id === p.id
                        return (
                          <div
                            key={p.id}
                            onClick={() => handleSelect(p.id)}
                            className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-indigo-950/50 border-indigo-500 shadow-sm'
                                : 'bg-[#182238] border-slate-700/60 hover:border-indigo-400/60'
                            }`}
                          >
                            <div className="text-xs font-semibold text-[#E5E7EB] mb-0.5">{p.name}</div>
                            <div className="text-[11px] text-[#94A3B8]">{p.sub}</div>
                          </div>
                        )
                      })}
                    </div>

                    <div className="flex justify-center my-2">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <line x1="8" y1="0" x2="8" y2="12" stroke="#6366F1" strokeWidth="1.5" className="flow-arrow" />
                        <path d="M5 9L8 13L11 9" fill="#6366F1" />
                      </svg>
                    </div>
                  </div>
                )
              }

              const isSelected = selectedBlock?.id === stage.id || selectedBlock?.label?.toLowerCase().includes(stage.name.toLowerCase())
              return (
                <div key={stage.id}>
                  <div
                    onClick={() => handleSelect(stage.id)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? stage.group === 'detection'
                          ? 'bg-cyan-950/40 border-cyan-400'
                          : stage.group === 'oversight'
                          ? 'bg-emerald-950/40 border-emerald-400'
                          : 'bg-indigo-950/40 border-indigo-400'
                        : 'bg-[#182238] border-slate-700/60 hover:border-slate-500'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#E5E7EB]">{stage.name}</div>
                      <div className="text-[11px] text-[#94A3B8] mt-0.5">{stage.sub}</div>
                    </div>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>

                  {idx < stages.length - 1 && (
                    <div className="flex justify-center my-1.5">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <line
                          x1="8"
                          y1="0"
                          x2="8"
                          y2="12"
                          stroke={stage.group === 'detection' ? '#22D3EE' : stage.group === 'oversight' ? '#34D399' : '#6366F1'}
                          strokeWidth="1.5"
                          className="flow-arrow"
                        />
                        <path
                          d="M5 9L8 13L11 9"
                          fill={stage.group === 'detection' ? '#22D3EE' : stage.group === 'oversight' ? '#34D399' : '#6366F1'}
                        />
                      </svg>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Right 5 cols: Component Specification Panel */}
        <div className="lg:col-span-5 sticky top-20 card-raised p-6">
          {selectedBlock ? (
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-700/60 mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                  {selectedBlock.tier || 'MODULE SPECIFICATION'}
                </span>
                <span className="text-xs font-mono text-[#94A3B8] bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  {selectedBlock.id}
                </span>
              </div>

              <h2 className="text-lg font-semibold text-[#E5E7EB] mb-1">{selectedBlock.label}</h2>
              <div className="text-xs text-[#94A3B8] font-mono mb-4">{selectedBlock.sublabel}</div>

              <div className="mb-5">
                <h3 className="text-xs font-semibold text-[#E5E7EB] mb-1.5 uppercase font-mono">Purpose & Operations</h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{selectedBlock.description}</p>
              </div>

              {selectedBlock.tools && selectedBlock.tools.length > 0 && (
                <div className="mb-5">
                  <h3 className="text-xs font-semibold text-[#E5E7EB] mb-2 uppercase font-mono">Tools & Algorithmic Methods</h3>
                  <div className="space-y-1.5">
                    {selectedBlock.tools.map((t, i) => (
                      <div
                        key={i}
                        className="text-xs text-[#E5E7EB] font-mono bg-[#121A2E] border border-slate-700/50 px-2.5 py-1.5 rounded-lg flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        <span>{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-700/60">
                <h3 className="text-xs font-semibold text-[#E5E7EB] mb-2 uppercase font-mono">Sample Pipeline Artifact</h3>
                <div className="p-3 rounded-lg bg-[#0B1020] border border-slate-800 font-mono text-[11px] text-cyan-300 overflow-x-auto leading-relaxed">
                  {selectedBlock.sample_output || `{\n  "status": "VALIDATED",\n  "target": "${selectedBlock.id}",\n  "confidence": 0.94,\n  "execution_mode": "DETERMINISTIC"\n}`}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-[#94A3B8] text-xs">
              Select a stage in the execution diagram to view its technical specification.
            </div>
          )}
        </div>
      </div>

      {/* Tech Stack Grouped in Cards */}
      <section className="mb-24">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-[#E5E7EB] tracking-tight mb-2">
            Technology Stack
          </h2>
          <p className="text-sm text-[#94A3B8]">
            Core libraries, graph engines, and neural frameworks powering the investigation pipeline.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {techStacks.map((stack) => (
            <div key={stack.category} className="card-dark p-6">
              <h3 className="text-sm font-semibold text-[#E5E7EB] mb-4 pb-2 border-b border-slate-800">
                {stack.category}
              </h3>
              <div className="space-y-3.5">
                {stack.items.map((item) => (
                  <div key={item.name} className="text-xs">
                    <span className="font-semibold text-cyan-300 block mb-0.5">{item.name}</span>
                    <span className="text-[#94A3B8] leading-relaxed">{item.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* "How an Alert Becomes a Case" Explainer */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="card-raised p-8"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <h2 className="text-lg font-semibold text-[#E5E7EB]">
              How an Alert Becomes a Case File
            </h2>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed mb-6 max-w-3xl">
            In financial transaction monitoring, flagging isolated transactions creates overwhelming false-positive alert volumes. Agentic AML groups scoring edges through connected component clustering into cohesive case files.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-4 bg-[#121A2E] border border-slate-700/50 rounded-xl">
              <span className="text-cyan-400 block mb-1">1. Edge Scoring</span>
              <span className="text-slate-300">Model ensemble scores each transaction edge across temporal velocity and GraphSAGE embeddings.</span>
            </div>
            <div className="p-4 bg-[#121A2E] border border-slate-700/50 rounded-xl">
              <span className="text-indigo-400 block mb-1">2. Subgraph Clustering</span>
              <span className="text-slate-300">Connected components of flagged edges within a time window are merged into a multi-entity Case ID.</span>
            </div>
            <div className="p-4 bg-[#121A2E] border border-slate-700/50 rounded-xl">
              <span className="text-emerald-400 block mb-1">3. Agentic Synthesis</span>
              <span className="text-slate-300">Agents analyze the complete cluster, ground typologies in statutes, and compute composite confidence.</span>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
