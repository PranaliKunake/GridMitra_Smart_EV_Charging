import { useState, useEffect } from 'react'
import { Sun, Leaf, TrendingUp, ArrowUpRight, ArrowDownLeft } from 'lucide-react'
import api from '../../services/api'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'

interface SolarBalance {
  balance_kwh: number
  total_earned_kwh: number
  total_used_kwh: number
  co2_offset_kg: number
  credit_rate: number
}

interface Transaction {
  id: number
  transaction_type: string
  amount_kwh: number
  description: string
  created_at: string
}

export default function SolarCreditsPage() {
  const [balance, setBalance] = useState<SolarBalance | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetch = async () => {
      try {
        const [balRes, txRes] = await Promise.all([
          api.get('/solar/balance'),
          api.get('/solar/credits/history'),
        ])
        setBalance(balRes.data.data)
        setTransactions(txRes.data.data || [])
      } catch {
        setError('Solar credits feature is not enabled or failed to load')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  if (loading) return <LoadingSpinner text="Loading solar credits..." />

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Solar Credits</h1>
        <p className="text-sm text-slate-500 mt-1">Your renewable energy credits and CO₂ savings</p>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-700 text-sm">
          {error} — Solar credits are optional and may not be enabled for your society.
        </div>
      )}

      {balance && (
        <>
          {/* Balance Card */}
          <div className="bg-gradient-to-br from-brand-green to-emerald-500 rounded-2xl p-6 text-white shadow-glow">
            <div className="flex items-center gap-3 mb-4">
              <Sun className="w-7 h-7" />
              <div>
                <h2 className="font-bold text-lg">Solar Credit Balance</h2>
                <p className="text-sm text-white/70">Actual renewable energy credits</p>
              </div>
            </div>
            <div className="text-5xl font-bold mb-1">{balance.balance_kwh.toFixed(2)}</div>
            <div className="text-white/80 text-sm">kWh available</div>
            <div className="mt-4 text-sm text-white/70">
              Rate: ₹{balance.credit_rate.toFixed(2)}/kWh ≈ ₹{(balance.balance_kwh * balance.credit_rate).toFixed(2)} value
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-5 shadow-card">
              <div className="flex items-center gap-2 mb-2 text-brand-green">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs font-medium">Total Earned</span>
              </div>
              <div className="text-2xl font-bold text-navy-900">{balance.total_earned_kwh.toFixed(2)} kWh</div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-card">
              <div className="flex items-center gap-2 mb-2 text-blue-500">
                <ArrowDownLeft className="w-4 h-4" />
                <span className="text-xs font-medium">Total Used</span>
              </div>
              <div className="text-2xl font-bold text-navy-900">{balance.total_used_kwh.toFixed(2)} kWh</div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-card">
              <div className="flex items-center gap-2 mb-2 text-emerald-500">
                <Leaf className="w-4 h-4" />
                <span className="text-xs font-medium">CO₂ Offset</span>
              </div>
              <div className="text-2xl font-bold text-navy-900">{balance.co2_offset_kg.toFixed(1)} kg</div>
              <div className="text-xs text-slate-400 mt-0.5">≈ {(balance.co2_offset_kg / 21).toFixed(1)} trees/year</div>
            </div>
          </div>

          {/* Transactions */}
          <div className="bg-white rounded-2xl shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-navy-900">Transaction History</h3>
            </div>
            <div className="divide-y divide-slate-50">
              {transactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tx.transaction_type === 'Credit' ? 'bg-green-100 text-brand-green' : 'bg-blue-100 text-blue-600'}`}>
                      {tx.transaction_type === 'Credit' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-navy-900">{tx.description}</p>
                      <p className="text-xs text-slate-400">{new Date(tx.created_at).toLocaleDateString('en-IN')}</p>
                    </div>
                  </div>
                  <div className={`font-semibold text-sm ${tx.transaction_type === 'Credit' ? 'text-brand-green' : 'text-blue-600'}`}>
                    {tx.transaction_type === 'Credit' ? '+' : '-'}{tx.amount_kwh.toFixed(2)} kWh
                  </div>
                </div>
              ))}
              {transactions.length === 0 && (
                <div className="text-center py-12 text-slate-400 text-sm">No transactions yet</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
