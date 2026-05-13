import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { useFinance } from '../context/FinanceContext'
import { MOIS, CATEGORIES, CAT_COLORS, fmt, fmtPct } from '../constants'

const TOOLTIP_STYLE = {
  contentStyle: { borderRadius: 10, border: '1px solid #e5e7eb', fontSize: 12 },
}

export default function Synthese() {
  const { depensesGrid, budgetGrid, revTotalByMois, depTotalByMois, budgetTotalByMois, annee } = useFinance()
  const dg = depensesGrid()
  const bg = budgetGrid()
  const cats = Object.keys(CATEGORIES)
  const revArr = revTotalByMois()
  const depArr = depTotalByMois()
  const bgtArr = budgetTotalByMois()

  // Totaux annuels par catégorie
  const catTotals = cats.map(c => ({
    cat: c,
    dep: MOIS.reduce((s, _, i) => s + (dg[c]?.[i+1] ?? 0), 0),
    bgt: MOIS.reduce((s, _, i) => s + (bg[c]?.[i+1] ?? 0), 0),
  }))

  const totalDepAnnee = depArr.reduce((s, v) => s + v, 0)
  const totalRevAnnee = revArr.reduce((s, v) => s + v, 0)
  const totalBgtAnnee = bgtArr.reduce((s, v) => s + v, 0)

  // Données bar chart : dépenses vs budget par catégorie
  const barData = catTotals
    .filter(d => d.dep > 0 || d.bgt > 0)
    .map(({ cat, dep, bgt }) => ({ name: cat.slice(0, 10), Dépensé: dep, Budget: bgt }))
    .sort((a, b) => b.Dépensé - a.Dépensé)

  // Données bar chart mensuel : revenus vs dépenses
  const monthData = MOIS.map((m, i) => ({
    mois: m.slice(0, 3),
    Revenus: revArr[i],
    Dépenses: depArr[i],
    Budget: bgtArr[i],
    Épargne: revArr[i] - depArr[i],
  }))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy hidden md:block">Synthèse {annee}</h1>

      {/* Résumé annuel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Revenus', value: fmt(totalRevAnnee), color: 'text-green-700', bg: 'bg-green-50' },
          { label: 'Dépenses', value: fmt(totalDepAnnee), color: 'text-red-700', bg: 'bg-red-50' },
          { label: 'Épargne', value: fmt(totalRevAnnee - totalDepAnnee), color: 'text-blue-700', bg: 'bg-blue-50' },
          { label: 'Budget total', value: fmt(totalBgtAnnee), color: 'text-orange-700', bg: 'bg-orange-50' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`card ${bg}`}>
            <p className="text-xs font-semibold text-gray-400 uppercase">{label}</p>
            <p className={`text-xl font-bold mt-1 ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Tableau mensuel */}
      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-700 text-sm">📅 Synthèse mensuelle</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="table-head text-left sticky left-0 bg-gray-50 min-w-[130px]">Indicateur</th>
                {MOIS.map(m => <th key={m} className="table-head text-right min-w-[80px]">{m.slice(0,3)}</th>)}
                <th className="table-head text-right bg-blue-50">Total</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: '▲ Revenus',        arr: revArr, cls: 'text-green-700 font-semibold', bg: 'bg-green-50' },
                { label: '▼ Dépenses',       arr: depArr, cls: 'text-red-700 font-semibold',   bg: 'bg-red-50'   },
                { label: '= Épargne nette',  arr: revArr.map((r, i) => r - depArr[i]), cls: 'text-blue-700 font-bold', bg: 'bg-blue-50' },
                { label: '~ Budget prévu',   arr: bgtArr, cls: 'text-orange-700',               bg: 'bg-orange-50' },
                { label: '± Écart vs budget',arr: bgtArr.map((b, i) => b - depArr[i]), cls: '', bg: '' },
              ].map(({ label, arr, cls, bg }) => {
                const total = arr.reduce((s, v) => s + v, 0)
                return (
                  <tr key={label} className="hover:bg-gray-50">
                    <td className={`table-cell font-medium text-gray-700 sticky left-0 ${bg || 'bg-white'}`}>{label}</td>
                    {arr.map((v, i) => (
                      <td key={i} className={`table-cell text-right ${cls} ${
                        label.includes('Écart') ? v < 0 ? 'text-red-600 font-bold' : 'text-green-700 font-bold' : ''
                      }`}>{v !== 0 ? fmt(v) : '—'}</td>
                    ))}
                    <td className={`table-cell text-right font-bold ${cls} bg-blue-50`}>{fmt(total)}</td>
                  </tr>
                )
              })}
              <tr className="bg-gray-50">
                <td className="table-cell font-medium text-gray-700 sticky left-0 bg-gray-50">⌀ Taux épargne</td>
                {revArr.map((r, i) => {
                  const ep = r - depArr[i]
                  const tx = r > 0 ? ep / r : 0
                  return <td key={i} className="table-cell text-right text-gray-600 text-xs">{r > 0 ? fmtPct(tx) : '—'}</td>
                })}
                <td className="table-cell text-right font-bold text-gray-700 bg-blue-50">
                  {totalRevAnnee > 0 ? fmtPct((totalRevAnnee - totalDepAnnee) / totalRevAnnee) : '—'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Bar chart : dépenses vs budget par catégorie */}
      <div className="card">
        <h2 className="font-semibold text-gray-700 mb-4 text-sm">📊 Dépensé vs Budget par catégorie</h2>
        {barData.length === 0
          ? <p className="text-gray-400 text-sm text-center py-8">Aucune donnée</p>
          : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 20, left: 80, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={75} />
                <Tooltip {...TOOLTIP_STYLE} formatter={v => fmt(v)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Dépensé" fill="#C00000" radius={[0,4,4,0]} />
                <Bar dataKey="Budget"  fill="#ED7D31" radius={[0,4,4,0]} opacity={0.7} />
              </BarChart>
            </ResponsiveContainer>
          )}
      </div>

      {/* Tableau détail par catégorie */}
      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-700 text-sm">📋 Détail par catégorie (annuel)</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="table-head text-left">Catégorie</th>
              <th className="table-head text-right">Dépensé</th>
              <th className="table-head text-right">Budget</th>
              <th className="table-head text-right">Écart</th>
              <th className="table-head text-right">% budget</th>
              <th className="table-head text-right">% total dép.</th>
            </tr>
          </thead>
          <tbody>
            {catTotals.sort((a,b) => b.dep - a.dep).map(({ cat, dep, bgt }) => {
              const ecart = bgt - dep
              const pctBgt = bgt > 0 ? dep / bgt : 0
              const pctTot = totalDepAnnee > 0 ? dep / totalDepAnnee : 0
              return (
                <tr key={cat} className="hover:bg-gray-50">
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: CAT_COLORS[cat] ?? '#888' }}/>
                      <span className="font-medium text-gray-700">{cat}</span>
                    </div>
                  </td>
                  <td className="table-cell text-right font-semibold text-red-700">{dep > 0 ? fmt(dep) : '—'}</td>
                  <td className="table-cell text-right text-orange-700">{bgt > 0 ? fmt(bgt) : '—'}</td>
                  <td className={`table-cell text-right font-bold ${ecart < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {dep > 0 || bgt > 0 ? fmt(ecart) : '—'}
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                        <div className={`h-1.5 rounded-full ${pctBgt > 1 ? 'bg-red-500' : 'bg-blue-500'}`}
                          style={{ width: `${Math.min(pctBgt * 100, 100)}%` }} />
                      </div>
                      <span className={`text-xs font-medium ${pctBgt > 1 ? 'text-red-600' : 'text-gray-600'}`}>
                        {bgt > 0 ? fmtPct(pctBgt) : '—'}
                      </span>
                    </div>
                  </td>
                  <td className="table-cell text-right text-gray-400 text-xs">{dep > 0 ? fmtPct(pctTot) : '—'}</td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="bg-navy text-white font-bold">
              <td className="px-3 py-3 text-sm">TOTAL</td>
              <td className="px-3 py-3 text-right text-sm">{fmt(totalDepAnnee)}</td>
              <td className="px-3 py-3 text-right text-sm">{fmt(totalBgtAnnee)}</td>
              <td className={`px-3 py-3 text-right text-sm ${totalBgtAnnee - totalDepAnnee < 0 ? 'text-red-300' : 'text-green-300'}`}>
                {fmt(totalBgtAnnee - totalDepAnnee)}
              </td>
              <td className="px-3 py-3 text-right text-sm">{totalBgtAnnee > 0 ? fmtPct(totalDepAnnee/totalBgtAnnee) : '—'}</td>
              <td className="px-3 py-3 text-right text-sm">100%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
