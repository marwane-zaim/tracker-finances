import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { TrendingUp, TrendingDown, PiggyBank, Percent } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { MOIS, fmt, fmtPct, CAT_COLORS } from '../constants'

function KpiCard({ label, value, sub, icon: Icon, color, bg }) {
  return (
    <div className={`card flex items-center gap-4 ${bg}`}>
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-xl font-bold text-gray-800 truncate">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

const TOOLTIP_STYLE = {
  contentStyle: { borderRadius: 10, border: '1px solid #e5e7eb', fontSize: 12 },
}

export default function Dashboard() {
  const { kpi, revTotalByMois, depTotalByMois, budgetTotalByMois, depensesGrid, dataLoading, annee } = useFinance()
  const k = kpi()

  // Données graphique mensuel (bar)
  const monthlyData = MOIS.map((m, i) => ({
    mois: m.slice(0, 3),
    Revenus:  revTotalByMois()[i],
    Dépenses: depTotalByMois()[i],
    Budget:   budgetTotalByMois()[i],
    Épargne:  revTotalByMois()[i] - depTotalByMois()[i],
  }))

  // Données pie (dépenses par catégorie YTD)
  const dg = depensesGrid()
  const pieData = Object.entries(dg)
    .map(([cat, byMois]) => ({ name: cat, value: Object.values(byMois).reduce((s, v) => s + v, 0) }))
    .filter(d => d.value > 0)
    .sort((a, b) => b.value - a.value)

  // Données épargne cumulée
  const revArr = revTotalByMois()
  const depArr = depTotalByMois()
  let cumul = 0
  const epargneData = MOIS.map((m, i) => {
    cumul += revArr[i] - depArr[i]
    return { mois: m.slice(0, 3), 'Épargne cumulée': Math.max(0, cumul), 'Épargne mensuelle': revArr[i] - depArr[i] }
  })

  if (dataLoading) return <div className="flex items-center justify-center h-64 text-gray-400 text-sm">Chargement des données…</div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy hidden md:block">Dashboard {annee}</h1>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Revenus YTD"      value={fmt(k.revTotal)} icon={TrendingUp}   color="bg-green-500"  sub="total année" />
        <KpiCard label="Dépenses YTD"     value={fmt(k.depTotal)} icon={TrendingDown}  color="bg-red-600"    sub="total année" />
        <KpiCard label="Épargne nette"    value={fmt(k.epargne)}  icon={PiggyBank}     color="bg-blue-600"   sub="revenus − dépenses" />
        <KpiCard label="Taux d'épargne"   value={fmtPct(k.tauxEp)} icon={Percent}      color="bg-slate-700"  sub="épargne / revenus" />
      </div>

      {/* Revenus vs Dépenses */}
      <div className="card">
        <h2 className="font-semibold text-gray-700 mb-4 text-sm">📊 Revenus vs Dépenses par mois</h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="mois" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
            <Tooltip {...TOOLTIP_STYLE} formatter={v => fmt(v)} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Revenus"  fill="#70AD47" radius={[4,4,0,0]} />
            <Bar dataKey="Dépenses" fill="#C00000" radius={[4,4,0,0]} />
            <Bar dataKey="Budget"   fill="#ED7D31" radius={[4,4,0,0]} opacity={0.6} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Épargne mensuelle / cumulée */}
        <div className="card">
          <h2 className="font-semibold text-gray-700 mb-4 text-sm">📈 Épargne mensuelle & cumulée</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={epargneData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mois" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip {...TOOLTIP_STYLE} formatter={v => fmt(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line dataKey="Épargne cumulée"  stroke="#2E75B6" strokeWidth={2.5} dot={false} />
              <Line dataKey="Épargne mensuelle" stroke="#70AD47" strokeWidth={1.5} strokeDasharray="4 2" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Répartition dépenses */}
        <div className="card">
          <h2 className="font-semibold text-gray-700 mb-4 text-sm">🍕 Répartition des dépenses</h2>
          {pieData.length === 0
            ? <p className="text-gray-400 text-sm text-center py-8">Aucune dépense enregistrée</p>
            : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}
                    label={({ name, percent }) => percent > 0.05 ? `${name.slice(0,8)} ${(percent*100).toFixed(0)}%` : null}
                    labelLine={false}>
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={CAT_COLORS[entry.name] ?? '#888'} />
                    ))}
                  </Pie>
                  <Tooltip {...TOOLTIP_STYLE} formatter={v => fmt(v)} />
                </PieChart>
              </ResponsiveContainer>
            )}
        </div>
      </div>

      {/* Top catégories */}
      {pieData.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-700 mb-4 text-sm">🏆 Top dépenses par catégorie</h2>
          <div className="space-y-2">
            {pieData.slice(0, 6).map(({ name, value }) => {
              const pct = k.depTotal > 0 ? value / k.depTotal : 0
              return (
                <div key={name} className="flex items-center gap-3">
                  <div className="w-24 text-xs text-gray-600 font-medium truncate">{name}</div>
                  <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                    <div className="h-2.5 rounded-full transition-all"
                      style={{ width: `${pct*100}%`, backgroundColor: CAT_COLORS[name] ?? '#888' }} />
                  </div>
                  <div className="text-xs font-semibold text-gray-700 w-20 text-right">{fmt(value)}</div>
                  <div className="text-xs text-gray-400 w-10 text-right">{fmtPct(pct)}</div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
