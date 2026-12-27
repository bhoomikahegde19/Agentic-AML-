import React, { useCallback, useEffect, useState } from 'react'
import { NOT_AVAILABLE, formatNumber } from '../utils/format'

interface ComparisonRow {
  Model: string
  threshold?: number
  precision?: number
  recall?: number
  f1?: number
  roc_auc?: number
  pr_auc?: number
  mcc?: number
}

interface ConfusionMatrix {
  tn?: number
  fp?: number
  fn?: number
  tp?: number
}

interface MetricsResponse {
  comparison_table?: ComparisonRow[]
  confusion_matrices?: {
    ensemble?: ConfusionMatrix
  }
}

interface EvaluationResponse {
  evaluation_summary?: {
    typology_accuracy?: number
    case_level_recall?: number
    limitations?: string[]
  }
}

function formatPct(val?: number | null): string {
  if (typeof val !== 'number' || Number.isNaN(val)) return NOT_AVAILABLE
  return `${(val * 100).toFixed(1)}%`
}

export const EvaluationPage: React.FC = () => {
  const [metricsData, setMetricsData] = useState<MetricsResponse | null>(null)
  const [evalData, setEvalData] = useState<EvaluationResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [metricsRes, evalRes] = await Promise.all([
        fetch('/api/metrics'),
        fetch('/api/evaluation'),
      ])
      if (!metricsRes.ok) {
        throw new Error(`Failed to load model metrics (HTTP ${metricsRes.status}).`)
      }
      if (!evalRes.ok) {
        throw new Error(`Failed to load evaluation report (HTTP ${evalRes.status}).`)
      }
      const [mJson, eJson] = await Promise.all([metricsRes.json(), evalRes.json()])
      setMetricsData(mJson)
      setEvalData(eJson)
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to load model results.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const comparisonRows = Array.isArray(metricsData?.comparison_table)
    ? metricsData!.comparison_table!
    : []
  const ensembleCm = metricsData?.confusion_matrices?.ensemble
  const summary = evalData?.evaluation_summary
  const limitations = Array.isArray(summary?.limitations) ? summary!.limitations! : []

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-6">
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold text-[#F3F4F6]">Model results</h1>
        <div className="p-4 rounded-lg border border-amber-500/40 bg-amber-500/10 text-sm text-amber-200">
          Results on synthetic proof-of-concept data with a very small number of illicit test transactions. They do not indicate real-world performance.
        </div>
      </div>

      {error && (
        <div className="card p-5 border-red-500/40 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-red-300">{error}</p>
          <button
            onClick={loadData}
            className="px-3.5 py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white text-sm font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {loading && !error && (
        <div className="card p-6 text-sm text-[#94A3B8]">Loading model results...</div>
      )}

      {!loading && !error && (
        <>
          {/* Case recall & typology accuracy */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="card p-5 space-y-1">
              <span className="text-sm text-[#94A3B8] block">Case recall</span>
              <span className="text-2xl font-semibold text-[#F3F4F6] tabular-nums">
                {formatPct(summary?.case_level_recall)}
              </span>
            </div>
            <div className="card p-5 space-y-1">
              <span className="text-sm text-[#94A3B8] block">Typology accuracy</span>
              <span className="text-2xl font-semibold text-[#F3F4F6] tabular-nums">
                {formatPct(summary?.typology_accuracy)}
              </span>
            </div>
          </div>

          {/* Model comparison table */}
          <section className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-[#263147]">
              <h2 className="text-lg font-semibold text-[#F3F4F6]">Model comparison</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#263147] bg-[#161F33] text-[#94A3B8]">
                    <th className="py-3 px-4 font-medium">Model</th>
                    <th className="py-3 px-4 font-medium text-right">Threshold</th>
                    <th className="py-3 px-4 font-medium text-right">Precision</th>
                    <th className="py-3 px-4 font-medium text-right">Recall</th>
                    <th className="py-3 px-4 font-medium text-right">F1</th>
                    <th className="py-3 px-4 font-medium text-right">ROC-AUC</th>
                    <th className="py-3 px-4 font-medium text-right">PR-AUC</th>
                    <th className="py-3 px-4 font-medium text-right">MCC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263147]">
                  {comparisonRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-6 px-4 text-center text-[#94A3B8]">
                        Not available
                      </td>
                    </tr>
                  ) : (
                    comparisonRows.map((row) => (
                      <tr key={row.Model}>
                        <td className="py-3 px-4 font-medium text-[#F3F4F6] whitespace-nowrap">
                          {row.Model}
                        </td>
                        <td className="py-3 px-4 text-right text-[#94A3B8] tabular-nums">
                          {formatNumber(row.threshold, 2)}
                        </td>
                        <td className="py-3 px-4 text-right text-[#E5E7EB] tabular-nums">
                          {formatNumber(row.precision, 4)}
                        </td>
                        <td className="py-3 px-4 text-right text-[#E5E7EB] tabular-nums">
                          {formatNumber(row.recall, 4)}
                        </td>
                        <td className="py-3 px-4 text-right text-[#E5E7EB] tabular-nums">
                          {formatNumber(row.f1, 4)}
                        </td>
                        <td className="py-3 px-4 text-right text-[#E5E7EB] tabular-nums">
                          {formatNumber(row.roc_auc, 4)}
                        </td>
                        <td className="py-3 px-4 text-right text-[#E5E7EB] tabular-nums">
                          {formatNumber(row.pr_auc, 4)}
                        </td>
                        <td className="py-3 px-4 text-right text-[#E5E7EB] tabular-nums">
                          {formatNumber(row.mcc, 4)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Ensemble confusion matrix */}
          <section className="card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#F3F4F6]">
              Ensemble confusion matrix
            </h2>

            {ensembleCm ? (
              <div className="overflow-x-auto">
                <table className="w-full max-w-xl text-sm border border-[#263147]">
                  <thead>
                    <tr className="bg-[#161F33] text-[#94A3B8]">
                      <th className="py-3 px-4 text-left font-medium border-b border-r border-[#263147]">
                        Actual \ Predicted
                      </th>
                      <th className="py-3 px-4 text-center font-medium border-b border-r border-[#263147]">
                        Normal
                      </th>
                      <th className="py-3 px-4 text-center font-medium border-b border-[#263147]">
                        Illicit
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th className="py-3 px-4 text-left font-medium text-[#94A3B8] bg-[#161F33] border-b border-r border-[#263147]">
                        Normal
                      </th>
                      <td className="py-4 px-4 text-center border-b border-r border-[#263147] bg-[#0B1020]">
                        <span className="text-lg font-semibold text-[#F3F4F6] block tabular-nums">
                          {typeof ensembleCm.tn === 'number' ? ensembleCm.tn : NOT_AVAILABLE}
                        </span>
                        <span className="text-xs text-[#94A3B8]">True negatives</span>
                      </td>
                      <td className="py-4 px-4 text-center border-b border-[#263147] bg-[#0B1020]">
                        <span className="text-lg font-semibold text-amber-300 block tabular-nums">
                          {typeof ensembleCm.fp === 'number' ? ensembleCm.fp : NOT_AVAILABLE}
                        </span>
                        <span className="text-xs text-[#94A3B8]">False positives</span>
                      </td>
                    </tr>
                    <tr>
                      <th className="py-3 px-4 text-left font-medium text-[#94A3B8] bg-[#161F33] border-r border-[#263147]">
                        Illicit
                      </th>
                      <td className="py-4 px-4 text-center border-r border-[#263147] bg-[#0B1020]">
                        <span className="text-lg font-semibold text-red-300 block tabular-nums">
                          {typeof ensembleCm.fn === 'number' ? ensembleCm.fn : NOT_AVAILABLE}
                        </span>
                        <span className="text-xs text-[#94A3B8]">False negatives</span>
                      </td>
                      <td className="py-4 px-4 text-center bg-[#0B1020]">
                        <span className="text-lg font-semibold text-emerald-300 block tabular-nums">
                          {typeof ensembleCm.tp === 'number' ? ensembleCm.tp : NOT_AVAILABLE}
                        </span>
                        <span className="text-xs text-[#94A3B8]">True positives</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-[#94A3B8]">Not available</p>
            )}
          </section>

          {/* Limitations */}
          <section className="card p-6 space-y-3">
            <h2 className="text-lg font-semibold text-[#F3F4F6]">Limitations</h2>
            {limitations.length === 0 ? (
              <p className="text-sm text-[#94A3B8]">Not available</p>
            ) : (
              <ul className="list-disc list-inside space-y-2 text-sm text-[#E5E7EB]">
                {limitations.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
