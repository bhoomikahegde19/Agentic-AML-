import React, { useState, useEffect } from 'react'
import { Layers, ArrowDown, Database, Cpu, ShieldAlert, Zap, Network, BookOpen, Scale, FileText, CheckCircle2, UserCheck, X } from 'lucide-react'

interface BlockItem {
  id: string
  label: string
  sublabel: string
  tier: string
  description: string
  tools: string[]
}

export const ArchitecturePage: React.FC = () => {
  const [blocks, setBlocks] = useState<BlockItem[]>([])
  const [selectedBlock, setSelectedBlock] = useState<BlockItem | null>(null)
  const [activeStep, setActiveStep] = useState(0)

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

  return (
    <div className="max-w-7xl mx-auto px-6 pt-24 pb-20">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-panel border border-cyan-500/30 text-xs font-mono text-cyan-300 mb-3">
          <Layers className="w-3.5 h-3.5" />
          <span>L1 - L4 MULTI-AGENT ARCHITECTURE</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Autonomous Forensic Intelligence Pipeline
        </h1>
        <p className="text-sm text-slate-400">
          The finalized end-to-end architecture matching our major project blueprint. Click any component block below to inspect its deterministic tooling, mathematical formulations, and live pipeline artifacts.
        </p>
      </div>

      {/* Main Architecture Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-20">
        {/* Left Column: Interactive Flow Steps */}
        <div className="lg:col-span-7 space-y-4">
          {blocks.map((block, idx) => {
            const isSelected = selectedBlock?.id === block.id
            return (
              <div
                key={block.id}
                onClick={() => setSelectedBlock(block)}
                className={`p-4 rounded-xl cursor-pointer transition-all duration-200 border ${
                  isSelected
                    ? 'glass-panel-glow border-cyan-500/60 translate-x-2'
                    : 'glass-panel border-white/5 hover:border-white/20 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg font-mono text-xs flex items-center justify-center font-bold ${
                        isSelected ? 'bg-cyan-500 text-slate-950' : 'bg-white/5 text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div>
                      <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                        {block.tier}
                      </div>
                      <div className="text-sm font-bold text-white">{block.label}</div>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-cyan-400 bg-cyan-950/40 px-2.5 py-1 rounded-md border border-cyan-800/40">
                    {block.sublabel}
                  </div>
                </div>

                {/* Connecting arrow */}
                {idx < blocks.length - 1 && (
                  <div className="flex justify-center -mb-3 mt-2">
                    <ArrowDown className="w-3.5 h-3.5 text-slate-600 animate-pulse" />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Right Column: Component Detail Drawer */}
        <div className="lg:col-span-5 sticky top-24">
          {selectedBlock ? (
            <div className="glass-panel p-6 rounded-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-950/30">
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold">
                    {selectedBlock.tier}
                  </span>
                  <h3 className="text-xl font-bold text-white mt-1">{selectedBlock.label}</h3>
                  <span className="text-xs font-mono text-slate-400">{selectedBlock.sublabel}</span>
                </div>
              </div>

              <div className="space-y-5 text-xs text-slate-300">
                <div>
                  <h4 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-bold">
                    Functional Objective
                  </h4>
                  <p className="leading-relaxed bg-black/30 p-3 rounded-xl border border-white/5">
                    {selectedBlock.description}
                  </p>
                </div>

                <div>
                  <h4 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2 font-bold">
                    Underlying Deterministic Tools & Modules
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedBlock.tools.map((tool) => (
                      <span
                        key={tool}
                        className="px-2.5 py-1 rounded-lg bg-cyan-950/40 border border-cyan-800/40 text-cyan-300 font-mono text-[11px]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <div className="text-[11px] text-slate-400 font-mono">
                    Deterministic guarantee: Tool outputs feed strictly into Pydantic-validated envelopes before any LLM interpretation.
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-8 rounded-2xl text-center text-slate-500">
              Select any architecture component on the left to inspect its forensic mechanics.
            </div>
          )}
        </div>
      </div>

      {/* "How an Alert Becomes a Case" Section */}
      <section className="glass-panel p-8 rounded-2xl border border-white/10">
        <h3 className="text-lg font-bold text-white mb-2">How an Alert Becomes an Investigation Case</h3>
        <p className="text-xs text-slate-400 mb-6 max-w-2xl">
          Unlike legacy systems that alert on isolated transactions without context, Agentic AML clusters correlated high-risk edges into multi-party network cases.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="p-4 rounded-xl bg-black/40 border border-white/5">
            <div className="font-mono text-cyan-400 font-bold mb-1">Step 1: Edge Scoring</div>
            <p className="text-slate-400 leading-relaxed">
              XGBoost tabular model and GraphSAGE edge classifier evaluate each incoming transaction against historical velocities and neighbor connectivity.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-black/40 border border-white/5">
            <div className="font-mono text-teal-400 font-bold mb-1">Step 2: Subgraph Clustering</div>
            <p className="text-slate-400 leading-relaxed">
              Flagged edges scoring above the tuned validation threshold (0.35) are grouped into connected components within a temporal sliding window.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-black/40 border border-white/5">
            <div className="font-mono text-amber-400 font-bold mb-1">Step 3: Multi-Agent Synthesis</div>
            <p className="text-slate-400 leading-relaxed">
              The clustered case envelope is handed off to parallel forensic agents for smurfing, cycle detection, and regulatory RAG compliance verification.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
