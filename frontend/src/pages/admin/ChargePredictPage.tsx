import { useState, useEffect } from 'react'
import { TrendingUp, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts'
import api from '../../services/api'
import { ApiResponse, DemandForecast } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { MetricCard } from '../../components/common/MetricCard'

export default function ChargePredictPage() {
  const [forecast, setForecast] = useState<DemandForecast | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchForecast = async () => {
      try {
        const res = await api.get<ApiResponse<DemandForecast>>('/predictions/demand')
        setForecast(res.data.data)
      } finally {
        setLoading(false)
      }
    }
    fetchForecast()
  }, [])

  if (loading) return <LoadingSpinner text="Running ChargePredict 24h Forecast..." />

  if (!forecast) {
    return <div className="p-8 text-center text-slate-500">Unable to load ChargePredict forecast</div>
  }

  const chartData = forecast.forecast_24h.map((pt) => ({
    hour: pt.hour_label,
    'Predicted Building (kW)': Number(pt.predicted_building_load.toFixed(1)),
    'Predicted EV (kW)': Number(pt.predicted_ev_demand.toFixed(1)),
    'Total Predicted (kW)': Number(pt.total_predicted_load.toFixed(1)),
  }))

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">ChargePredict — 24h Demand Forecasting</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {forecast.model_type} • {forecast.data_provenance}
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-xs font-bold">
          Predicted Metrics
        </span>
      </div>

      {forecast.peak_alert && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-amber-900 text-sm">Peak Demand Alert — {forecast.peak_alert.peak_hour}</p>
            <p className="text-xs text-amber-800 mt-0.5">{forecast.peak_alert.message}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          title="Predicted Peak Hour"
          value={forecast.peak_hour}
          subtitle="Highest expected transformer load"
          icon={Clock}
          variant="amber"
        />
        <MetricCard
          title="Predicted Peak Load"
          value={forecast.peak_demand_kw.toFixed(1)}
          unit="kW"
          subtitle={`Configured Limit: ${forecast.configured_capacity ?? '—'} kW`}
          icon={TrendingUp}
          variant="blue"
        />
        <MetricCard
          title="Registered Society EVs"
          value={forecast.registered_evs ?? 0}
          subtitle="Factored into moving-average curve"
          icon={CheckCircle2}
          variant="green"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
        <h2 className="font-bold text-navy-900 mb-4">24-Hour Predicted Load Curve</h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
              <YAxis unit=" kW" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Total Predicted (kW)" stroke="#10243A" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="Predicted EV (kW)" stroke="#35D07F" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Predicted Building (kW)" stroke="#64748B" strokeDasharray="4 4" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {forecast.recommendations.map((rec, i) => (
          <div
            key={i}
            className={`rounded-2xl p-5 border ${
              rec.recommended ? 'bg-brand-mint/30 border-brand-green/40' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-navy-900 text-sm">{rec.period}</span>
              <span className="text-xs font-semibold text-slate-600">{rec.time_range}</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{rec.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
