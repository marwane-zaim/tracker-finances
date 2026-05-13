import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, ArrowLeftRight, TrendingUp, Wallet, BarChart3, LogOut, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import { signOut } from '../lib/db'
import { ANNEE } from '../constants'

const NAV = [
  { to: '/',             icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/transactions', icon: ArrowLeftRight,  label: 'Transactions'  },
  { to: '/revenus',      icon: TrendingUp,      label: 'Revenus'       },
  { to: '/budget',       icon: Wallet,          label: 'Budget'        },
  { to: '/synthese',     icon: BarChart3,        label: 'Synthèse'      },
]

export default function Layout({ children }) {
  const { user, annee, setAnnee, loadData, dataLoading } = useFinance()
  const [yearOpen, setYearOpen] = useState(false)
  const years = [ANNEE - 1, ANNEE, ANNEE + 1]

  const handleSignOut = async () => { await signOut(); window.location.reload() }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-56 bg-navy text-white flex-shrink-0">
        <div className="p-5 border-b border-white/10">
          <div className="text-2xl font-bold flex items-center gap-2">💰 <span className="text-sm font-normal opacity-70">Finances</span></div>
          {/* Sélecteur année */}
          <div className="mt-3 relative">
            <button onClick={() => setYearOpen(v => !v)}
              className="flex items-center gap-1 text-sm bg-white/10 rounded-lg px-3 py-1.5 w-full hover:bg-white/20 transition-colors">
              {annee} {yearOpen ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
            </button>
            {yearOpen && (
              <div className="absolute top-9 left-0 bg-white text-gray-800 rounded-lg shadow-xl w-full z-50 overflow-hidden">
                {years.map(y => (
                  <button key={y} onClick={() => { setAnnee(y); setYearOpen(false) }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${annee === y ? 'font-bold text-blue-700' : ''}`}>
                    {y}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive ? 'bg-white/15 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button onClick={() => loadData()}
            className="flex items-center gap-2 text-white/60 hover:text-white text-xs px-3 py-2 w-full rounded-lg hover:bg-white/10 transition-colors mb-1">
            {dataLoading ? '↻ Chargement…' : '↻ Rafraîchir les données'}
          </button>
          <div className="text-white/40 text-xs px-3 py-1 truncate">{user?.email}</div>
          <button onClick={handleSignOut}
            className="flex items-center gap-2 text-white/60 hover:text-red-300 text-sm px-3 py-2 w-full rounded-lg hover:bg-white/10 transition-colors">
            <LogOut size={15} /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Contenu principal */}
      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto p-4 md:p-6">
          {/* Header mobile */}
          <div className="flex items-center justify-between mb-4 md:hidden">
            <div className="font-bold text-lg text-navy">💰 Finances {annee}</div>
            <select value={annee} onChange={e => setAnnee(Number(e.target.value))}
              className="input w-auto text-sm">
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          {children}
        </div>
      </main>

      {/* Bottom nav — mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 flex z-50">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center py-2 text-[10px] gap-0.5 transition-colors ${
                isActive ? 'text-blue-700 font-semibold' : 'text-gray-400'}`}>
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
