import { useEffect, useState } from 'react'
import {
  Play, Pause, RotateCcw, Cpu, Building2, Zap, AlertTriangle
} from 'lucide-react'
import { useSimulationStore } from '../../store/useSimulationStore'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'
import { EnergyFlowVisual } from '../../components/common/EnergyFlowVisual'

export default function SimulationPage() {
  const {
    state,
    isLoading,
    error,
    fetchStatus,
    startSimulation,
    pauseSimulation,
    resetSimulation,
    switchProfile,
    applyScenario,
  } = useSimulationStore()

  const [speed, setSpeed] = useState(1.0)

  useEffect(() => {
    fetchStatus()
  }, [fetchStatus])

  if (!state && isLoading) return <LoadingSpinner text="Loading Simulation Center..." />

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 flex items-center gap-2">
            <Cpu className="w-6 h-6 text-brand-green" /> Simulation Control Center
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Switch society profiles and trigger all 7 deterministic stress-test scenarios
          </p>
        </div>
        {state && (
          <div className="flex items-center gap-2">
            <StatusBadge status={state.simulation.is_running ? 'Active' : 'Paused'} size="md" />
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-navy-900">
              {state.simulation.active_scenario}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-700 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Playback & Speed Controls */}
      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {!state?.simulation.is_running ? (
            <button
              onClick={() => startSimulation(speed)}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-green text-white text-sm font-bold hover:bg-emerald-500 transition-all"
            >
              <Play className="w-4 h-4" /> Start Simulation
            </button>
          ) : (
            <button
              onClick={() => pauseSimulation()}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-bold hover:bg-amber-600 transition-all"
            >
              <Pause className="w-4 h-4" /> Pause
            </button>
          )}
          <button
            onClick={() => resetSimulation()}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-all"
          >
            <RotateCcw className="w-4 h-4" /> Reset Baseline
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Speed:</span>
          {[1.0, 2.0, 5.0, 10.0].map((sp) => (
            <button
              key={sp}
              onClick={() => {
                setSpeed(sp)
                if (state?.simulation.is_running) startSimulation(sp)
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                speed === sp ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {sp}x
            </button>
          ))}
        </div>
      </div>

      {/* Society Profile Switcher */}
      {state && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.available_profiles.map((prof) => {
            const active = state.simulation.selected_profile === prof.id
            return (
              <button
                key={prof.id}
                onClick={() => switchProfile(prof.id)}
                disabled={isLoading}
                className={`text-left p-5 rounded-2xl border-2 transition-all ${
                  active
                    ? 'border-brand-green bg-brand-mint/30 shadow-soft'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-navy-900 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-brand-green" /> {prof.name}
                  </span>
                  {active && (
                    <span className="text-xs font-bold text-brand-green">Active Profile</span>
                  )}
                </div>
                <p className="text-xs text-slate-600">{prof.description}</p>
              </button>
            )
          })}
        </div>
      )}

      {/* Live Energy Flow */}
      {state && <EnergyFlowVisual capacity={state.capacity_metrics} />}

      {/* 7 Scenarios */}
      {state && (
        <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
          <h2 className="font-bold text-navy-900 mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-brand-green" /> 7 Predefined Engineering Scenarios
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.available_scenarios.map((sc) => {
              const isActive = state.simulation.active_scenario === sc.id
              return (
                <div
                  key={sc.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                    isActive ? 'border-brand-green bg-brand-mint/20' : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div>
                    <h3 className="font-bold text-navy-900 text-sm">{sc.name}</h3>
                    <p className="text-xs text-slate-600 mt-1">{sc.description}</p>
                  </div>
                  <button
                    onClick={() => applyScenario(sc.id)}
                    disabled={isLoading}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-brand-green text-white'
                        : 'bg-navy-900 text-white hover:bg-navy-800'
                    }`}
                  >
                    {isActive ? 'Active Scenario (Re-apply)' : 'Trigger Scenario'}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
