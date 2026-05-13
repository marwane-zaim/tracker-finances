import { useState, useCallback } from 'react'
import { useFinance } from '../context/FinanceContext'
import { upsertRevenu } from '../lib/db'
import { MOIS, REVENUS_TYPES, fmt } from '../constants'

function EditCell({ value, onSave }) {
  const [v, setV] = useState(value === 0 ? '' : String(value))
  const [editing, setEditing] = useState(false)
  const [saving, setSaving]   = useState(false)

  const commit = async () => {
    const n = parseFloat(v) || 0
    if (n === value) { setEditing(false); return }
    setSaving(true)
    await onSave(n)
    setSaving(false)
    setEditing(false)
  }

  if (!editing)
    return (
      <td className="table-cell text-right cursor-pointer hover:bg-blue-50 transition-colors min-w-[80px]"
          onClick={() => setEditing(true)}>
        <span className={value > 0 ? 'text-gray-800 font-medium' : 'text-gray-300'}>{value > 0 ? fmt(value) : '—'}</span>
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

export default function Revenus() {
  const { revGrid, loadData, annee } = useFinance()
  const grid = revGrid()

  const save = useCallback(async (typeRevenu, mois, montant) => {
    await upsertRevenu(annee, mois, typeRevenu, montant)
    await loadData()
  }, [annee, loadData])

  // Totaux colonnes (par mois)
  const totalByMois = MOIS.map((_, i) => {
    return REVENUS_TYPES.reduce((s, t) => s + (grid[t]?.[i+1] ?? 0), 0)
  })
  const totalAnnee = totalByMois.reduce((s, v) => s + v, 0)

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-navy hidden md:block">Revenus {annee}</h1>
        <p className="text-sm text-gray-400 mt-0.5 hidden md:block">Clique sur une cellule pour modifier. Appuie sur Entrée pour valider.</p>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="table-head text-left sticky left-0 bg-gray-50 min-w-[140px]">Type de revenu</th>
                {MOIS.map(m => <th key={m} className="table-head text-right min-w-[80px]">{m.slice(0,3)}</th>)}
                <th className="table-head text-right bg-blue-50 min-w-[90px]">Total</th>
              </tr>
            </thead>
            <tbody>
              {REVENUS_TYPES.map(type => {
                const totalType = MOIS.reduce((s, _, i) => s + (grid[type]?.[i+1] ?? 0), 0)
                return (
                  <tr key={type} className="hover:bg-gray-50">
                    <td className="table-cell font-medium text-gray-700 sticky left-0 bg-white">{type}</td>
                    {MOIS.map((_, i) => (
                      <EditCell key={i} value={grid[type]?.[i+1] ?? 0}
                        onSave={(n) => save(type, i+1, n)} />
                    ))}
                    <td className="table-cell text-right font-bold text-green-700 bg-green-50">{fmt(totalType)}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="bg-navy text-white">
                <td className="px-3 py-3 font-bold text-sm sticky left-0 bg-navy">Total mensuel</td>
                {totalByMois.map((t, i) => (
                  <td key={i} className="px-3 py-3 text-right font-bold text-sm">{t > 0 ? fmt(t) : '—'}</td>
                ))}
                <td className="px-3 py-3 text-right font-bold bg-blue-900">{fmt(totalAnnee)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
      <p className="text-xs text-gray-400">💡 Les données sont sauvegardées en temps réel dans Supabase.</p>
    </div>
  )
}
