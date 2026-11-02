import React from 'react'
import { Shield, ExternalLink, Award, Globe } from 'lucide-react'

export const Footer: React.FC = () => {
  return (
    <footer className="mt-24 border-t border-white/5 bg-[#03060f] relative overflow-hidden">
      <div className="absolute inset-0 bg-radial-gradient from-cyan-950/10 via-transparent to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Project Identity */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-5 h-5 text-cyan-400" />
              <span className="font-bold text-base tracking-tight text-white">Agentic AML Intelligence Engine</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md mb-4">
              Autonomous multi-agent architecture for anti-money laundering investigation. Combines cost-sensitive XGBoost and PyTorch Graph Neural Networks with deterministic forensic tooling and grounded regulatory retrieval.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-950/40 border border-cyan-800/40 text-cyan-300 text-xs font-mono">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>Aligned with UN SDG Target 16.4: Reduce Illicit Financial Flows</span>
            </div>
          </div>

          {/* Col 2: Student Team */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 mb-3 font-semibold">Student Researchers</h4>
            <ul className="text-xs text-slate-400 space-y-1.5 font-medium">
              <li className="hover:text-cyan-300 transition-colors">Aditya B Rawanawar (1DS22AI005)</li>
              <li className="hover:text-cyan-300 transition-colors">Bhoomika Hegde (1DS22AI018)</li>
              <li className="hover:text-cyan-300 transition-colors">Jayashreedevi K T (1DS22AI034)</li>
              <li className="hover:text-cyan-300 transition-colors">Manasa M (1DS22AI043)</li>
            </ul>
          </div>

          {/* Col 3: Academic Guides */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 mb-3 font-semibold">Project Guidance</h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div>
                <div className="text-white font-medium">Dr. Aruna M. G.</div>
                <div className="text-[11px] text-slate-500">Project Guide, Dept. of AI&ML</div>
              </div>
              <div>
                <div className="text-white font-medium">Mr. Basudev Panda</div>
                <div className="text-[11px] text-slate-500">Co-Guide, Dept. of AI&ML</div>
              </div>
              <div className="text-[11px] text-slate-500 pt-1">
                Dayananda Sagar College of Engineering, Bangalore - 560078
              </div>
            </div>
          </div>
        </div>

        {/* Bottom strip */}
        <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 font-mono gap-3">
          <div>Major Project B.E. Degree Proof of Concept (POC) | Academic Year 2026-2027</div>
          <div className="flex items-center gap-4">
            <span className="text-amber-400/80">Synthetic benchmark data: IBM Transactions AML (HI-Small)</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
