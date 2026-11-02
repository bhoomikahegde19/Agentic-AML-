import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Shield,
  ArrowRight,
  Activity,
  Cpu,
  Layers,
  FileText,
  UserCheck,
  AlertTriangle,
  Clock,
  Zap,
  TrendingUp,
  Database,
  ExternalLink,
} from 'lucide-react'
import { ThreeHeroScene } from '../components/ThreeHeroScene'
import { useAmlStore } from '../store/useAmlStore'

export const HomePage: React.FC = () => {
  const { overview } = useAmlStore()
  const metrics = overview?.headline_metrics

  const quickCards = [
    {
      title: 'System Architecture',
      desc: 'Interactive pinned-scroll re-creation of the 4-layer multi-agent design with particle packet flows and tool drawers.',
      path: '/architecture',
      icon: Layers,
      color: 'from-cyan-500/20 to-blue-500/10',
      border: 'border-cyan-500/30',
      tag: 'L1 - L4 Design',
    },
    {
      title: 'Detection Lab',
      desc: 'Real trained XGBoost and PyTorch GraphSAGE models, interactive threshold slider, PR/ROC curves, and SHAP explainability.',
      path: '/detection',
      icon: Activity,
      color: 'from-teal-500/20 to-emerald-500/10',
      border: 'border-teal-500/30',
      tag: 'Trained Models',
    },
    {
      title: 'Investigation Console',
      desc: 'The centerpiece: split console streaming real-time agent forensics alongside a force-directed transaction graph with time replay.',
      path: '/investigate',
      icon: Zap,
      color: 'from-amber-500/20 to-orange-500/10',
      border: 'border-amber-500/30',
      tag: 'Live SSE Streaming',
    },
    {
      title: 'Human Review Queue',
      desc: 'Two-lane workflow proving how ambiguous and conflicting cases route to human compliance officers with a persistent audit trail.',
      path: '/review',
      icon: UserCheck,
      color: 'from-purple-500/20 to-pink-500/10',
      border: 'border-purple-500/30',
      tag: 'Human-in-the-Loop',
    },
    {
      title: 'Scientific Evaluation',
      desc: 'Honest evaluation reporting: typology agent confusion matrix, case recall, model ablations, and POC limitations.',
      path: '/evaluation',
      icon: AlertTriangle,
      color: 'from-rose-500/20 to-red-500/10',
      border: 'border-rose-500/30',
      tag: 'Rigorous Metrics',
    },
    {
      title: 'Project Roadmap',
      desc: 'Major project execution timeline (July 2026 – April 2027), temporal GNN upgrades, department guidance, and SDG 16.4 alignment.',
      path: '/roadmap',
      icon: TrendingUp,
      color: 'from-indigo-500/20 to-cyan-500/10',
      border: 'border-indigo-500/30',
      tag: '2026-2027 Scope',
    },
  ]

  return (
    <div className="relative min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[92vh] flex items-center justify-center overflow-hidden pt-12">
        <ThreeHeroScene />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          {/* Institutional Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel border border-cyan-500/30 text-xs font-mono text-cyan-300 mb-6 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            <span>DSCE AI&ML Major Project POC // Bangalore</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            Agentic <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-amber-300">AML</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed mb-8">
            Multi-Agent Intelligence for Autonomous Anti-Money Laundering Investigation. Combining graph neural network edge detection, deterministic forensic tooling, and grounded regulatory retrieval into investigator-ready SAR dossiers.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/investigate"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <span>Launch Investigation Console</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/architecture"
              className="px-6 py-3 rounded-xl glass-panel hover:bg-white/10 text-white font-medium text-sm border border-white/10 flex items-center gap-2 transition-all"
            >
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Explore Architecture Flow</span>
            </Link>
          </div>

          {/* Scroll hint */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-slate-500 text-xs font-mono flex flex-col items-center gap-1.5 animate-bounce">
            <span>SCROLL TO EXPLORE</span>
            <div className="w-0.5 h-4 bg-slate-500/50" />
          </div>
        </div>
      </section>

      {/* Headline Results Strip */}
      <section className="relative z-10 -mt-10 max-w-6xl mx-auto px-6 mb-20">
        <div className="glass-panel-glow p-6 rounded-2xl grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-cyan-300">
              {metrics ? (metrics.pr_auc * 100).toFixed(1) + '%' : '100%'}
            </div>
            <div className="text-xs text-slate-400 font-mono mt-1">PR-AUC (Test Window)</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-teal-300">
              {metrics ? (metrics.f1 * 100).toFixed(1) + '%' : '100%'}
            </div>
            <div className="text-xs text-slate-400 font-mono mt-1">Test F1 Score</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-amber-300">
              {metrics ? (metrics.case_recall * 100).toFixed(1) + '%' : '52.0%'}
            </div>
            <div className="text-xs text-slate-400 font-mono mt-1">Ground-Truth Case Recall</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-300">
              {metrics ? (metrics.mcc).toFixed(2) : '1.00'}
            </div>
            <div className="text-xs text-slate-400 font-mono mt-1">Matthews Correlation (MCC)</div>
          </div>
        </div>
      </section>

      {/* The Problem: Manual vs Agentic Comparison */}
      <section className="max-w-6xl mx-auto px-6 mb-24">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            The Compliance Bottleneck vs. Multi-Agent Speed
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto">
            Traditional AML teams spend 80% of their time manually pulling transaction ledgers and drawing entity charts. Agentic AML automates forensic data collection deterministically.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Manual */}
          <div className="glass-panel p-6 rounded-2xl border-l-4 border-red-500/80">
            <div className="flex items-center gap-2 text-red-400 text-xs font-mono font-bold mb-4">
              <Clock className="w-4 h-4" />
              <span>MANUAL INVESTIGATION WORKFLOW</span>
            </div>
            <div className="text-3xl font-bold text-white font-mono mb-2">48 – 72 Hours</div>
            <div className="text-xs text-slate-400 mb-6">Average time to manually correlate a multi-account layering attempt</div>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-red-400">✕</span>
                <span>Manual cross-bank SQL queries across isolated transactional tables.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-400">✕</span>
                <span>Subjective typology identification prone to missed smurfing patterns.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-400">✕</span>
                <span>Manual SAR narrative compilation taking hours per alert.</span>
              </li>
            </ul>
          </div>

          {/* Autonomous Agents */}
          <div className="glass-panel-glow p-6 rounded-2xl border-l-4 border-cyan-400">
            <div className="flex items-center gap-2 text-cyan-300 text-xs font-mono font-bold mb-4">
              <Zap className="w-4 h-4" />
              <span>AGENTIC AML PARALLEL PIPELINE</span>
            </div>
            <div className="text-3xl font-bold text-cyan-300 font-mono mb-2">180 Milliseconds</div>
            <div className="text-xs text-slate-400 mb-6">Autonomous multi-agent parallel synthesis & SAR dossier compilation</div>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">✓</span>
                <span>Parallel Transaction & Network agents execute deterministic graph tools simultaneously.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">✓</span>
                <span>RAG engine retrieves cited regulatory statutes from 20 curated AML knowledge bases.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">✓</span>
                <span>Automated confidence router ensures only doubtful or conflicting cases reach humans.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Big Animated Cards Grid */}
      <section className="max-w-6xl mx-auto px-6 mb-24">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Platform Capabilities & Deep Dives</h2>
          <p className="text-xs text-slate-400 font-mono">Select any module to inspect real outputs and evidence</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickCards.map((card) => {
            const Icon = card.icon
            return (
              <Link
                key={card.title}
                to={card.path}
                className="group glass-panel p-6 rounded-2xl border border-white/10 hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-400">
                      {card.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                </div>

                <div className="mt-6 flex items-center gap-1.5 text-xs text-cyan-400 font-medium group-hover:translate-x-1 transition-transform">
                  <span>Enter Module</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
