import React from 'react'
import { MapPin, Calendar, CheckCircle2, TrendingUp, Users, Award, Shield, Globe, Cpu, Database } from 'lucide-react'

export const RoadmapPage: React.FC = () => {
  const milestones = [
    {
      phase: 'Phase 1: Proof of Concept & Benchmark Validation',
      timeline: 'July 2026 – August 2026',
      status: 'COMPLETED (CURRENT POC)',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      description: 'End-to-end pipeline implementation: temporal feature engineering, XGBoost baseline, PyTorch GraphSAGE edge classifier, 20-doc RAG engine, multi-agent LangGraph orchestrator, and human-in-the-loop review.',
      deliverables: [
        'IBM AML HI-Small benchmark ingestion and ground-truth pattern parser',
        'Strict chronological 60/20/20 split with past-only feature calculation',
        'Offline deterministic template degradation & local Ollama LLM integration',
        'Interactive dark financial-intelligence noir web application & PDF report generator',
      ],
    },
    {
      phase: 'Phase 2: Temporal Dynamic GNNs & Scaled Data Variants',
      timeline: 'September 2026 – November 2026',
      status: 'NEXT MILESTONE',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      description: 'Upgrading the graph detection layer from static snapshot message passing to continuous-time Dynamic Graph Neural Networks (Temporal Graph Attention Networks - TGAT / EvolveGCN).',
      deliverables: [
        'Benchmark scaling to IBM AML HI-Medium (3.2M transactions) and HI-Large',
        'Continuous-time edge embeddings capturing inter-transaction arrival deltas',
        'Comparative evaluation: TGAT vs EvolveGCN vs Static GraphSAGE',
        'Graph anomaly explanation using Captum integrated gradients',
      ],
    },
    {
      phase: 'Phase 3: Distributed Graph Database & Real-Time Ingestion',
      timeline: 'December 2026 – January 2027',
      status: 'SCHEDULED',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      description: 'Transitioning from in-memory NetworkX to enterprise distributed graph storage (Neo4j Graph Database) with live event streaming via Apache Kafka.',
      deliverables: [
        'Neo4j graph database cluster setup with Cypher query optimization',
        'Real-time transaction stream ingestion via Apache Kafka',
        'Sub-10ms topological cycle and bipartite path extraction',
        'Enterprise RBAC authentication for compliance officer tiers',
      ],
    },
    {
      phase: 'Phase 4: Domain Expert Certification & Final Project Thesis',
      timeline: 'February 2027 – April 2027',
      status: 'FINAL CAPSTONE',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      description: 'Comprehensive domain validation of the RAG compliance knowledge base with certified AML compliance specialists (ACAMS / FIU-IND context) and final B.E. major project defense.',
      deliverables: [
        'Domain expert validation and sign-off on 20+ compliance documents',
        'Empirical benchmark paper submission to IEEE / ACM AI conferences',
        'Comprehensive thesis report and live defense at DSCE Bangalore',
        'Open-source release of the Agentic AML forensic framework',
      ],
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-6 pt-24 pb-20">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-panel border border-indigo-500/30 text-xs font-mono text-indigo-300 mb-3">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>PROJECT ROADMAP 2026 – 2027</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          From Proof of Concept to Capstone Deployment
        </h1>
        <p className="text-sm text-slate-400">
          Four structured development phases guiding our B.E. Major Project at Dayananda Sagar College of Engineering, culminating in real-time distributed deployment and academic publication.
        </p>
      </div>

      {/* Animated Timeline */}
      <div className="space-y-8 mb-24 relative before:absolute before:inset-0 before:left-4 md:before:left-1/2 before:w-0.5 before:bg-white/10">
        {milestones.map((m, idx) => {
          const isEven = idx % 2 === 0
          return (
            <div
              key={m.phase}
              className={`relative flex flex-col md:flex-row items-start ${
                isEven ? 'md:flex-row-reverse' : ''
              } gap-8`}
            >
              {/* Timeline Center Dot */}
              <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-slate-950 border-2 border-cyan-400 flex items-center justify-center z-10">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              </div>

              {/* Content Card */}
              <div className="ml-10 md:ml-0 md:w-[46%] glass-panel p-6 rounded-2xl border border-white/10 hover:border-cyan-500/40 transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-mono text-slate-400 font-bold">{m.timeline}</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${m.badgeColor}`}>
                    {m.status}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white mb-2">{m.phase}</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">{m.description}</p>

                <div className="space-y-1.5 pt-3 border-t border-white/10 text-xs font-mono text-slate-400">
                  <div className="text-[10px] uppercase tracking-wider text-cyan-400 font-bold mb-1">
                    Key Deliverables:
                  </div>
                  {m.deliverables.map((deliv) => (
                    <div key={deliv} className="flex items-start gap-2">
                      <span className="text-cyan-400">▸</span>
                      <span>{deliv}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* UN SDG 16.4 Alignment Banner */}
      <section className="glass-panel-glow p-8 rounded-3xl border border-cyan-500/40 mb-20">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center text-cyan-300 shrink-0">
            <Globe className="w-8 h-8" />
          </div>
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold mb-1">
              Social Impact & Global Alignment
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              UN Sustainable Development Goal Target 16.4
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
              "By 2030, significantly reduce illicit financial and arms flows, strengthen the recovery and return of stolen assets and combat all forms of organized crime." Agentic AML directly serves this mandate by automating the identification of cross-border smurfing, shell entity concealment, and pass-through money mule corridors.
            </p>
          </div>
        </div>
      </section>

      {/* Academic Team & Project Guidance */}
      <section className="glass-panel p-8 rounded-3xl border border-white/10">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-white mb-2">Project Team & Academic Guidance</h2>
          <p className="text-xs text-slate-400 font-mono">
            Department of Artificial Intelligence & Machine Learning, Dayananda Sagar College of Engineering, Bangalore
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Students */}
          <div className="p-6 rounded-2xl bg-black/40 border border-white/5 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Student Researchers (B.E. AI&ML 2026-2027)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="font-bold text-white">Aditya B Rawanawar</div>
                <div className="text-[11px] font-mono text-slate-400">USN: 1DS22AI005</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="font-bold text-white">Bhoomika Hegde</div>
                <div className="text-[11px] font-mono text-slate-400">USN: 1DS22AI018</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="font-bold text-white">Jayashreedevi K T</div>
                <div className="text-[11px] font-mono text-slate-400">USN: 1DS22AI034</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="font-bold text-white">Manasa M</div>
                <div className="text-[11px] font-mono text-slate-400">USN: 1DS22AI043</div>
              </div>
            </div>
          </div>

          {/* Guides */}
          <div className="p-6 rounded-2xl bg-black/40 border border-white/5 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-teal-400 font-bold flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span>Faculty Guidance & Mentorship</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
                <div className="font-bold text-white text-sm">Dr. Aruna M. G.</div>
                <div className="text-cyan-300 font-mono text-xs">Project Guide</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Department of Artificial Intelligence & Machine Learning, DSCE Bangalore
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
                <div className="font-bold text-white text-sm">Mr. Basudev Panda</div>
                <div className="text-teal-300 font-mono text-xs">Co-Guide</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Department of Artificial Intelligence & Machine Learning, DSCE Bangalore
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
