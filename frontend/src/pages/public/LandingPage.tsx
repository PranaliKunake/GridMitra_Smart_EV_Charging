import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Zap, ShieldCheck, Sun, BatteryCharging, ArrowRight, CheckCircle2,
  AlertTriangle, Users, Building, Activity, Cpu, Clock, Award, HelpCircle
} from 'lucide-react';
import { Footer } from '../../components/common/Footer';
import { EnergyFlowVisual } from '../../components/common/EnergyFlowVisual';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">

      {/* SECTION 1: HERO */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-32 overflow-hidden bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-mint text-emerald-800 text-xs font-bold mb-6 border border-emerald-200 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-brand-green animate-ping" />
              Next-Gen Smart EV Energy Management for Residential Societies
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-navy-900 tracking-tight leading-tight mb-6">
              The Future of EV Charging Starts at Your Society.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8">
              GridMitra intelligently coordinates residential EV charging, balances available electrical capacity, and helps communities make smarter charging decisions without overloading building transformers.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <NavLink
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-brand-green hover:bg-brand-greenHover text-navy-900 font-bold text-sm transition-all shadow-glow hover:scale-[1.02]"
              >
                Launch Live Demo <ArrowRight className="w-4 h-4" />
              </NavLink>
              <NavLink
                to="/how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white border border-slate-200 text-navy-900 font-bold text-sm hover:bg-slate-50 transition-all shadow-soft"
              >
                How It Works
              </NavLink>
            </div>
          </div>

          {/* Hero Visual: Interactive Live Energy Flow Diagram */}
          <div className="max-w-5xl mx-auto mt-6">
            <EnergyFlowVisual />
          </div>
        </div>
      </section>

      {/* SECTION 2: THE PROBLEM */}
      <section className="py-20 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">The Challenge</span>
            <h2 className="text-3xl font-extrabold text-navy-900 mt-1">
              Why Unmanaged Residential Charging Fails
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              As EV adoption grows across Mumbai's residential buildings, societies face severe infrastructure limitations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-soft">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold mb-5">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-navy-900 mb-2">Sanctioned Load Limits</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Transformers in older buildings cannot support 10+ EVs charging at 7.4 kW simultaneously without tripping main incomers or triggering heavy DISCOM penalties.
              </p>
            </div>

            <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-soft">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold mb-5">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-navy-900 mb-2">Resident Priority Clashes</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                First-come-first-served models lead to charger hogging where one fully charged vehicle blocks a neighbor who has an urgent morning flight or emergency.
              </p>
            </div>

            <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-soft">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold mb-5">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-navy-900 mb-2">Zero Energy Visibility</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Society committees lack real-time submetering data to correlate building peak hours, rooftop solar generation windows, and individual EV consumption.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: THE GRIDMITRA SOLUTION */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-green">Intelligent Solution</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2 mb-6 leading-tight">
                An Intelligent Coordination Layer for Mumbai Societies
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                GridMitra does not require societies to replace expensive transformers or assume rooftop solar is mandatory. It works as a deterministic management layer that orchestrates charging within configured safety reserves.
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-1 rounded-full bg-emerald-100 text-emerald-700 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-navy-900">Deterministic Transformer Protection</h4>
                    <p className="text-xs text-slate-500">Active non-EV building loads and EV draws are continuously balanced to preserve strict safety buffers.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-1 rounded-full bg-emerald-100 text-emerald-700 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-navy-900">FairShare AI Scheduling</h4>
                    <p className="text-xs text-slate-500">Transparent scoring incorporates urgency, departure deadline, wait time, and weekly usage fairness.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-1 rounded-full bg-emerald-100 text-emerald-700 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-navy-900">EmergencyBoost Override</h4>
                    <p className="text-xs text-slate-500">Residents in genuine medical or urgent need get evaluated and deliverable energy prioritized safely.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-navy-900 p-8 rounded-3xl text-white shadow-card border border-navy-800">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-green" /> Real-World Engineering Safeguards
              </h3>
              <ul className="space-y-4 text-xs text-slate-300">
                <li className="p-3.5 rounded-2xl bg-navy-800 border border-navy-700">
                  <strong className="text-white block mb-0.5">Grid-First Architecture:</strong>
                  Operates 100% reliably on existing grid infrastructure with or without rooftop solar.
                </li>
                <li className="p-3.5 rounded-2xl bg-navy-800 border border-navy-700">
                  <strong className="text-white block mb-0.5">Solar-Optional Incentives:</strong>
                  When solar surplus exists, automatically channels green energy and awards resident SolarCredits.
                </li>
                <li className="p-3.5 rounded-2xl bg-navy-800 border border-navy-700">
                  <strong className="text-white block mb-0.5">Retrofit-Ready Compatibility:</strong>
                  Supports smart submeters, standard Type-2 AC chargers, and 15A socket bays seamlessly.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 & 5: CORE FEATURES GRID */}
      <section className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-green">Core Capabilities</span>
            <h2 className="text-3xl font-extrabold text-navy-900 mt-1">
              Engineered for Fairness, Safety, and Transparency
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-soft hover:shadow-card transition-all">
              <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 w-fit mb-4">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-navy-900 mb-2">FairShare AI</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Deterministic mathematical scoring that weighs departure deadlines, requested energy, and past usage to prevent charger monopoly.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-soft hover:shadow-card transition-all">
              <div className="p-3 rounded-2xl bg-rose-50 text-rose-600 w-fit mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-navy-900 mb-2">EmergencyBoost</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Instant priority allocation for critical hospital runs or low battery without violating transformer safety limits.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-soft hover:shadow-card transition-all">
              <div className="p-3 rounded-2xl bg-sky-50 text-sky-600 w-fit mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-navy-900 mb-2">ChargePredict</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Time-of-day moving average demand forecasting alerting society administrators to evening peak windows in advance.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-soft hover:shadow-card transition-all">
              <div className="p-3 rounded-2xl bg-amber-50 text-amber-600 w-fit mb-4">
                <Sun className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-navy-900 mb-2">SolarCredit</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Optional green incentive system rewarding residents with credits and CO2 offset metrics when charging during solar peaks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: FAIRSHARE DEEP DIVE */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-navy-900 rounded-3xl p-8 lg:p-12 text-white border border-navy-800 shadow-card">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-green">Explainable AI</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 mb-4">
                Zero Mystery. Every Scheduling Decision is Fully Explained.
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                Unlike opaque algorithms, FairShare generates human-readable explanations displayed on resident screens so everyone understands why a slot was assigned.
              </p>
              <div className="p-4 rounded-2xl bg-navy-800/80 border border-navy-700 text-xs font-mono text-emerald-400">
                &quot;Ranked #1 due to High Urgency (score 75), departure in 2.5h, and 45m wait time without prior sessions today.&quot;
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 12: DEMO SCENARIOS SHOWCASE */}
      <section className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-green">Interactive Evaluation</span>
            <h2 className="text-3xl font-extrabold text-navy-900 mt-1">
              7 Realistic Predefined Demonstration Scenarios
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Ready to demonstrate live for hackathon judges across both Small (50 flats) and Large (200 flats) societies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { id: '1', title: 'Normal Evening Charging', desc: 'Standard load balancing across resident requests with departure deadlines.' },
              { id: '2', title: 'High Demand Surge', desc: 'Simultaneous queue influx: proves capacity throttling and fair anti-monopoly ranking.' },
              { id: '3', title: 'EmergencyBoost Priority', desc: 'Medical urgency overrides queue safely without exceeding transformer reserve.' },
              { id: '4', title: 'Solar Generation Peak', desc: 'Solar surplus activated: demonstrates SolarCredits and CO2 emission offset telemetry.' },
              { id: '5', title: 'Solar Unavailable Mode', desc: 'Pure grid-first mode: verifies platform runs seamlessly without solar panels.' },
              { id: '6', title: 'Charger Outage & Re-route', desc: 'Charger goes offline: affected sessions immediately re-allocated with notifications.' },
            ].map((sc) => (
              <div key={sc.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-soft">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  Scenario {sc.id}
                </span>
                <h3 className="text-base font-bold text-navy-900 mt-3 mb-1.5">{sc.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{sc.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <NavLink
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-navy-900 text-white font-bold text-xs hover:bg-navy-800 transition-colors shadow-soft"
            >
              Open Simulation Center in Demo Mode <ArrowRight className="w-4 h-4" />
            </NavLink>
          </div>
        </div>
      </section>

      {/* SECTION 16: FAQ */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-green">Frequently Asked Questions</span>
            <h2 className="text-3xl font-extrabold text-navy-900 mt-1">
              Common Questions from Society Committees
            </h2>
          </div>

          <div className="space-y-4">
            {[
              {
                q: 'Does GridMitra require our society to have rooftop solar?',
                a: 'No. GridMitra is strictly Grid-First. Solar is an optional green incentive feature that activates only if your society configures a solar installation.'
              },
              {
                q: 'Will GridMitra increase our sanctioned electrical load?',
                a: 'No. GridMitra is an intelligent management layer. It coordinates charging demand entirely within your existing sanctioned load and configured safety reserves.'
              },
              {
                q: 'How does FairShare prevent one resident from hogging the charger?',
                a: 'FairShare applies an anti-monopoly fairness coefficient. Residents who have already charged multiple times this week receive lower fairness bonuses compared to neighbors waiting for their first charge.'
              },
              {
                q: 'Can residents trigger an EmergencyBoost when they have a genuine emergency?',
                a: 'Yes. Residents can request EmergencyBoost with departure times and reasons. GridMitra calculates achievable energy before departure and safely prioritizes the session.'
              }
            ].map((faq, i) => (
              <div key={i} className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <h4 className="text-sm font-bold text-navy-900 mb-2">{faq.q}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-16 bg-navy-900 text-white border-t border-navy-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-white mb-4">
            Ready to Experience Smart EV Energy Management?
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl mx-auto mb-8">
            Test the live platform now with pre-seeded demo societies, active charging sessions, and real-time capacity control.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <NavLink
              to="/login"
              className="px-6 py-3.5 rounded-2xl bg-brand-green hover:bg-brand-greenHover text-navy-900 text-xs font-bold transition-all shadow-glow"
            >
              Sign In with Demo Credentials
            </NavLink>
            <NavLink
              to="/register"
              className="px-6 py-3.5 rounded-2xl bg-navy-800 hover:bg-navy-700 text-white text-xs font-bold border border-navy-700 transition-all"
            >
              Register New Society
            </NavLink>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
