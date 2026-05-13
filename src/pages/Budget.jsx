import { useState, useCallback } from 'react'
import { useFinance } from '../context/FinanceContext'
import { upsertBudget } from '../lib/db'
import { MOIS, CATEGORIES, fmt } from '../constants'

function EditCell({ value, onSave, depense }) {
  const [v, setV]         = useState(value === 0 ? '' : String(value))
  const [editing, setEditing] = useState(false)

  const commit = async () => {
    const n = parseFloat(v) || 0
    if (n !== value) await onSave(n)
    setEditing(false)
  }

  const pct = value > 0 && depense > 0 ? depense / value : 0
  const over = pct > 1

  if (!editing)
    return (
      <td className={`table-cell text-right cursor-pointer hover:bg-blue-50 transition-colors min-w-[80px] ${over ? 'bg-red-50' : ''}`}
          onClick={() => setEditing(true)}>
        <div className="flex flex-col items-end">
          <span className={value > 0 ? 'font-medium text-gray-700' : 'text-gray-300'}>{value > 0 ? fmt(value) : '—'}</span>
          {depense > 0 && <span className={`text-[10px] ${over ? 'text-red-600 font-bold' : 'text-gray-400'}`}>
            {fmt(depense)} réel
          </span>}
        </div>
      </td>
    )

  return (
    <td className="p-1 min-w-[80px]">
      <input autoFocus className="input text-right py-1 px-2 text-sm"
        type="number" step="1" min="0" value={v}
        onChange={e => setV(e.target.value)}
        onBlur={commit}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false) }} />
    </td>
  )
}

export default function Budget() {
  const { budgetGrid, depensesGrid, loadData, annee } = useFinance()
  const bg = budgetGrid()
  const dg = depensesGrid()

  const save = useCallback(async (cat, mois, montant) => {
    await upsertBudget(annee, mois, cat, montant)
    await loadData()
  }, [annee, loadData])

  const cats = Object.keys(CATEGORIES)

  // Totaux
  const totalBudgetByMois = MOIS.map((_, i) =>
    cats.reduce((s, c) => s + (bg[c]?.[i+1] ?? 0), 0))
  const totalDepByMois = MOIS.map((_, i) =>
    cats.reduce((s, c) => s + (dg[c]?.[i+1] ?? 0), 0))
  const totalBudgetAnnee = totalBudgetByMois.reduce((s, v) => s + v, 0)
  const totalDepAnnee    = totalDepByMois.reduce((s, v) => s + v, 0)

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-navy hidden md:block">Budget {annee}</h1>
        <p className="text-sm text-gray-400 mt-0.5 hidden md:block">
          Clique pour modifier. La 2ème ligne = dépenses réelles. Fond rouge = dépassement.
        </p>
      </div>

      {/* Légende */}
      <div className="flex gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-100 border border-red-300 inline-block"/>Dépassement budget</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-gray-50 inline-block"/>Dans le budget</span>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="table-head text-left sticky left-0 bg-gray-50 min-w-[140px]">Catégorie</th>
                {MOIS.map(m => <th key={m} className="table-head text-right min-w-[90px]">{m.slice(0,3)}</th>)}
                <th className="table-head text-right bg-blue-50 min-w-[90px]">Total budget</th>
              </tr>
            </thead>
            <tbody>
              {cats.map(cat => {
                const totalBgtCat = MOIS.reduce((s, _, i) => s + (bg[cat]?.[i+1] ?? 0), 0)
                return (
                  <tr key={cat} className="hover:bg-gray-50">
                    <td className="table-cell font-medium text-gray-700 sticky left-0 bg-white">{cat}</td>
                    {MOIS.map((_, i) => (
                      <EditCell key={i}
                        value={bg[cat]?.[i+1] ?? 0}
                        depense={dg[cat]?.[i+1] ?? 0}
                        onSave={(n) => save(cat, i+1, n)} />
                    ))}
                    <td className="table-cell text-right font-bold text-blue-700 bg-blue-50">{fmt(totalBgtCat)}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="bg-navy text-white">
                <td className="px-3 py-3 font-bold text-sm sticky left-0 bg-navy">Total mensuel</td>
                {totalBudgetByMois.map((t, i) => (
                  <td key={i} className="px-3 py-2 text-right text-sm">
                    <div className="font-bold">{t > 0 ? fmt(t) : '—'}</div>
                    {totalDepByMois[i] > 0 && (
                      <div className={`text-[10px] ${totalDepByMois[i] > t ? 'text-red-300 font-bold' : 'text-white/50'}`}>
                        {fmt(totalDepByMois[i])} réel
                      </div>
                    )}
                  </td>
                ))}
                <td className="px-3 py-3 text-right font-bold bg-blue-900">
                  <div>{fmt(totalBudgetAnnee)}</div>
                  <div className="text-[10px] text-white/60">{fmt(totalDepAnnee)} réel</div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
      <p className="text-xs text-gray-400">💡 Les modifications sont sauvegardées immédiatement.</p>
    </div>
  )
}
