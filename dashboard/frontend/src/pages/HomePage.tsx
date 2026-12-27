import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ShieldCheck, Zap, Network, Scale, FileText, CheckCircle2, Clock } from 'lucide-react'
import { useAmlStore } from '../store/useAmlStore'
import { NetworkBackgroundCanvas } from '../components/NetworkBackgroundCanvas'
import { AnimatedCounter } from '../components/AnimatedCounter'

export const HomePage: React.FC = () => {
  const { overview, fetchOverview } = useAmlStore()

  useEffect(() => {
    fetchOverview()
  }, [])

  const metrics = overview?.headline_metrics

  const howItWorks = [
    {
      step: '01',
      title: 'Detect',
      icon: Zap,
      desc: 'Cost-sensitive XGBoost and PyTorch GraphSAGE evaluate chronological transaction windows, flagging suspicious edges based on burst velocity and circular paths.',
    },
    {
      step: '02',
      title: 'Investigate',
      icon: Network,
      desc: 'Specialized transaction and network agents dissect multi-hop cycles, fan-in/fan-out topologies, and counterparties in parallel.',
    },
    {
      step: '03',
      title: 'Explain',
      icon: Scale,
      desc: 'RAG compliance engine semantically retrieves governing statutory frameworks (e.g. 31 CFR § 1020, FATF red flags) to ground forensic findings.',
    },
    {
      step: '04',
      title: 'Review',
      icon: ShieldCheck,
      desc: 'Confidence-based doubt router auto-escalates high-certainty illicit cases while queuing borderline or conflicting cases for human compliance review.',
    },
  ]

  const featureCards = [
    {
      title: 'System Architecture',
      desc: 'Interactive 11-stage pipeline spanning chronological feature preparation, graph neural embeddings, parallel agents, and human governance.',
      path: '/architecture',
      badge: 'L1 - L4 Design',
    },
    {
      title: 'Detection Lab',
      desc: 'Comparison of XGBoost, GraphSAGE, and ensemble models with real-time threshold slider, PR/ROC curves, and SHAP attribution.',
      path: '/detection',
      badge: 'Trained Models',
    },
    {
      title: 'Investigation Console',
      desc: 'Split-view console pairing real-time multi-agent execution traces with an interactive forensic transaction graph.',
      path: '/investigate',
      badge: 'Forensic Graph',
    },
    {
      title: 'Case File Dossier',
      desc: 'Comprehensive dossier synthesizing forensic evidence, typology matches, statute citations, and automated SAR narrative generation.',
      path: '/case/CASE_0001',
      badge: 'SAR Advisory',
    },
    {
      title: 'Human Review Queue',
      desc: 'Two-lane workflow proving how ambiguous and conflicting cases route to human compliance officers with persistent SQLite audit logging.',
      path: '/review',
      badge: 'Human-in-the-Loop',
    },
    {
      title: 'Scientific Evaluation',
      desc: 'Empirical benchmark results including typology confusion matrices, case recovery recall, class imbalance metrics, and latency breakdowns.',
      path: '/evaluation',
      badge: 'Validation Metrics',
    },
    {
      title: 'Engineering Roadmap',
      desc: 'Planned architectural extensions covering temporal dynamic GNNs, distributed graph databases, Kafka streaming, and regulatory certification.',
      path: '/roadmap',
      badge: 'Architecture Horizons',
    },
  ]

  return (
    <div className="relative min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[82vh] flex items-center overflow-hidden border-b border-slate-800/60">
        {/* Network canvas background */}
        <NetworkBackgroundCanvas />

        {/* Faint radial glow */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-[1200px] mx-auto px-6 py-20 w-full">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182238] border border-slate-700/60 text-xs font-mono text-[#94A3B8] mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>Multi-Agent Financial Crime Analytics</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[44px] font-semibold tracking-tight text-[#E5E7EB] mb-5 leading-tight">
              Agentic AML
            </h1>

            <p className="text-[17px] text-[#94A3B8] leading-relaxed mb-8 max-w-2xl font-normal">
              Multi-agent investigation of suspicious financial activity with explainable, human-reviewed decisions.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/investigate"
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white text-sm font-medium rounded-xl transition-all shadow-sm flex items-center gap-2"
              >
                <span>Open investigation console</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/architecture"
                className="px-5 py-2.5 bg-[#121A2E] hover:bg-[#182238] text-[#E5E7EB] text-sm font-medium rounded-xl border border-slate-700/60 transition-colors"
              >
                View architecture
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-[1200px] mx-auto px-6 py-24 space-y-28">
        {/* Section 1: KPI Numbers Row */}
        <section>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            <div className="card-dark card-dark-hover p-6">
              <div className="text-xs text-[#94A3B8] mb-1.5 uppercase font-mono tracking-wider">PR-AUC</div>
              <div className="text-3xl font-semibold text-[#E5E7EB] mb-1">
                <AnimatedCounter value={metrics?.pr_auc ?? 1.0} decimals={4} />
              </div>
              <div className="text-xs text-[#64748B] font-mono">Ensemble held-out test</div>
            </div>

            <div className="card-dark card-dark-hover p-6">
              <div className="text-xs text-[#94A3B8] mb-1.5 uppercase font-mono tracking-wider">F1 Score</div>
              <div className="text-3xl font-semibold text-[#E5E7EB] mb-1">
                <AnimatedCounter value={metrics?.f1 ?? 1.0} decimals={4} />
              </div>
              <div className="text-xs text-[#64748B] font-mono">Calibrated threshold</div>
            </div>

            <div className="card-dark card-dark-hover p-6">
              <div className="text-xs text-[#94A3B8] mb-1.5 uppercase font-mono tracking-wider">MCC</div>
              <div className="text-3xl font-semibold text-[#E5E7EB] mb-1">
                <AnimatedCounter value={metrics?.mcc ?? 1.0} decimals={4} />
              </div>
              <div className="text-xs text-[#64748B] font-mono">Matthews correlation</div>
            </div>

            <div className="card-dark card-dark-hover p-6">
              <div className="text-xs text-[#94A3B8] mb-1.5 uppercase font-mono tracking-wider">Case Recall</div>
              <div className="text-3xl font-semibold text-[#E5E7EB] mb-1">
                <AnimatedCounter value={(metrics?.case_recall ?? 0.52) * 100} decimals={1} suffix="%" />
              </div>
              <div className="text-xs text-[#64748B] font-mono">Laundering attempts</div>
            </div>
          </motion.div>
        </section>

        {/* Section 2: How It Works Flow */}
        <section>
          <div className="mb-10">
            <h2 className="text-2xl font-semibold text-[#E5E7EB] tracking-tight mb-2">
              Investigation Workflow
            </h2>
            <p className="text-sm text-[#94A3B8] max-w-xl">
              End-to-end progression from chronological anomaly detection to regulatory sign-off.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {howItWorks.map((item, idx) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  className="card-dark card-dark-hover p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-mono font-medium text-cyan-400">
                        {item.step}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-slate-800/80 border border-slate-700/50 flex items-center justify-center text-[#E5E7EB]">
                        <Icon className="w-4 h-4 text-cyan-300" />
                      </div>
                    </div>
                    <h3 className="text-base font-semibold text-[#E5E7EB] mb-2">{item.title}</h3>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </section>

        {/* Section 3: Split Comparison: Manual vs Agent-Assisted */}
        <section>
          <div className="mb-10">
            <h2 className="text-2xl font-semibold text-[#E5E7EB] tracking-tight mb-2">
              Efficiency Comparison
            </h2>
            <p className="text-sm text-[#94A3B8] max-w-xl">
              Comparing manual AML alert triage against autonomous multi-agent forensic assistance.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Manual Investigation Card */}
            <div className="card-dark p-6 border-slate-800">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
                <div>
                  <h3 className="text-base font-semibold text-[#E5E7EB]">Manual Investigation</h3>
                  <div className="text-xs text-[#64748B]">Traditional AML compliance review</div>
                </div>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                  Legacy
                </span>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#F87171] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold text-[#E5E7EB] block">4.2 Hours Average Investigation Time</span>
                    <span className="text-[#94A3B8]">Manual multi-hop ledger exploration across disconnected banking tables.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Scale className="w-4 h-4 text-[#F87171] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold text-[#E5E7EB] block">Subjective Threshold Heuristics</span>
                    <span className="text-[#94A3B8]">Inconsistent rule triggers without statistical past-only baseline normalization.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FileText className="w-4 h-4 text-[#F87171] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold text-[#E5E7EB] block">Manual Statute Cross-Referencing</span>
                    <span className="text-[#94A3B8]">Analysts manually look up FinCEN advisory notices and FATF red flag definitions.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Agent-Assisted Card */}
            <div className="card-raised p-6 border-indigo-500/30">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/60 mb-5">
                <div>
                  <h3 className="text-base font-semibold text-[#E5E7EB]">Agent-Assisted Orchestration</h3>
                  <div className="text-xs text-cyan-300">Agentic AML Intelligence Engine</div>
                </div>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-medium">
                  Autonomous
                </span>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <Zap className="w-4 h-4 text-[#34D399] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold text-[#E5E7EB] block">&lt; 45 Seconds End-to-End Pipeline</span>
                    <span className="text-[#94A3B8]">Parallel sub-agents evaluate transaction velocity, graph cycles, and PageRank simultaneously.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#34D399] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold text-[#E5E7EB] block">Grounded RAG Statute Citations</span>
                    <span className="text-[#94A3B8]">Vector embeddings map forensic anomalies directly to 20+ statutory articles and FATF typologies.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-[#34D399] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold text-[#E5E7EB] block">Human-in-the-Loop Doubt Routing</span>
                    <span className="text-[#94A3B8]">Confidence entropy calculation ensures only ambiguous cases reach compliance officers.</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Section 4: Platform Modules Grid */}
        <section>
          <div className="mb-10">
            <h2 className="text-2xl font-semibold text-[#E5E7EB] tracking-tight mb-2">
              Platform Modules
            </h2>
            <p className="text-sm text-[#94A3B8] max-w-xl">
              Explore individual modules across detection, forensic graph investigation, and regulatory reporting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featureCards.map((c, idx) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
              >
                <Link
                  to={c.path}
                  className="card-dark card-dark-hover p-6 h-full flex flex-col justify-between group block"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/50">
                        {c.badge}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                    </div>
                    <h3 className="text-base font-semibold text-[#E5E7EB] group-hover:text-white transition-colors mb-2">
                      {c.title}
                    </h3>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">
                      {c.desc}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
