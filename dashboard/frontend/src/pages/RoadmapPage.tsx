import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Globe, Database, Cpu, Network, ShieldCheck, Zap } from 'lucide-react'

export const RoadmapPage: React.FC = () => {
  const milestones = [
    {
      title: 'Temporal Dynamic Graph Neural Networks',
      badge: 'Architecture Phase 1',
      icon: Network,
      desc: 'Upgrading the graph detection layer from static snapshot message passing to continuous-time dynamic graph neural networks (TGAT, EvolveGCN). Ingests exact transaction arrival deltas directly into edge embeddings without loss of temporal resolution.',
    },
    {
      title: 'Distributed Graph Database Storage',
      badge: 'Infrastructure Phase 2',
      icon: Database,
      desc: 'Transitioning from in-memory NetworkX subgraphs to an enterprise distributed graph database (Neo4j / Memgraph). Enables Cypher-based subgraph queries, persistent cross-case counterparty indexing, and sub-10ms cycle traversals.',
    },
    {
      title: 'Scaled Dataset Variants (HI-Medium & HI-Large)',
      badge: 'Data Scale Phase 3',
      icon: TrendingUp,
      desc: 'Scaling the benchmark ingestion pipeline from HI-Small to IBM AML HI-Medium (3.2 million transactions) and HI-Large datasets to stress-test memory utilization and distributed neighbor sampling.',
    },
    {
      title: 'Advanced LLM Reasoning Swarms',
      badge: 'Intelligence Phase 4',
      icon: Cpu,
      desc: 'Configurable provider integration allowing seamless transition between local quantized models (e.g. Llama 3.1 8B via Ollama) and cloud-hosted frontier models for enhanced forensic narration and multi-hop legal analysis.',
    },
    {
      title: 'Real-Time Event Monitoring & Ingestion',
      badge: 'Streaming Phase 5',
      icon: Zap,
      desc: 'Integrating message broker ingestion via Apache Kafka or RabbitMQ. Allows real-time transaction scoring at ingestion time with dynamic sliding window feature computation and sub-second alert triggers.',
    },
    {
      title: 'Domain Expert Validation & Certification',
      badge: 'Compliance Phase 6',
      icon: ShieldCheck,
      desc: 'Formal validation of RAG compliance retrieval and SAR narrative synthesis with certified Anti-Money Laundering specialists (CAMS) across statutory jurisdictions.',
    },
    {
      title: 'Multi-Jurisdictional Regulatory Alignment',
      badge: 'Global Standards Phase 7',
      icon: Globe,
      desc: 'Expanding regulatory vector embeddings to cover European Union 6AMLD, UK Proceeds of Crime Act (POCA), and APAC anti-money laundering mandates alongside US FinCEN frameworks.',
    },
  ]

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-24 space-y-16">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182238] border border-slate-700/60 text-xs font-mono text-cyan-300 mb-3">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Strategic Horizons</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#E5E7EB] mb-2">
          Project Roadmap & Engineering Milestones
        </h1>
        <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          Planned architectural extensions for enterprise scalability, real-time transaction ingestion, and international regulatory alignment.
        </p>
      </div>

      {/* Vertical Animated Timeline */}
      <div className="relative pl-6 md:pl-8 before:absolute before:left-2.5 md:before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800 space-y-8 max-w-3xl">
        {milestones.map((m, idx) => {
          const Icon = m.icon
          return (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="relative card-dark card-dark-hover p-6"
            >
              {/* Dot */}
              <div className="absolute -left-6 md:-left-8 top-6 -translate-x-1/2 w-4 h-4 rounded-full bg-[#0B1020] border-2 border-cyan-400 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              </div>

              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono text-cyan-400 px-2.5 py-0.5 rounded bg-cyan-950/40 border border-cyan-800/40">
                  {m.badge}
                </span>
                <span className="font-mono text-xs text-[#64748B]">
                  Stage {String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              <h2 className="text-base font-semibold text-[#E5E7EB] mb-2 flex items-center gap-2">
                <Icon className="w-4 h-4 text-indigo-400" />
                <span>{m.title}</span>
              </h2>

              <p className="text-xs text-[#94A3B8] leading-relaxed">
                {m.desc}
              </p>
            </motion.div>
          )
        })}
      </div>

      {/* UN SDG 16.4 Alignment Small Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45 }}
        className="card-raised p-6 max-w-3xl flex items-start gap-4"
      >
        <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-800/40 text-cyan-400 shrink-0">
          <Globe className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#E5E7EB] mb-1">
            Aligned with UN Sustainable Development Goal (SDG) Target 16.4
          </h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            By 2030, significantly reduce illicit financial and arms flows, strengthen the recovery and return of stolen assets, and combat all forms of organized crime through transparent, auditable artificial intelligence forensics.
          </p>
        </div>
      </motion.div>
    </div>
  )
}
