import React from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Cpu, Zap, Clock, Sun, ShieldCheck, FileSpreadsheet, Bell, Compass } from 'lucide-react';

export const FeaturesPage: React.FC = () => {
  const features = [
    {
      icon: Cpu,
      title: 'FairShare AI Scheduling Engine',
      desc: 'Deterministic multi-factor queue scoring that incorporates departure time, requested energy, waiting duration, and past allocations to ensure anti-monopoly fairness.',
      tag: 'Core Algorithm',
    },
    {
      icon: Zap,
      title: 'EmergencyBoost Priority Protocol',
      desc: 'Evaluates critical battery deficits and hospital/departure emergencies, delivering maximum feasible energy before departure without violating transformer reserve limits.',
      tag: 'Urgent Dispatch',
    },
    {
      icon: Clock,
      title: 'ChargePredict Demand Forecasting',
      desc: 'Time-of-day and day-of-week demand curve forecasting across 24 hourly buckets. Alerts committee members to projected evening peak bottlenecks.',
      tag: 'Forecasting',
    },
    {
      icon: Sun,
      title: 'SolarCredit Green Incentive Tracking',
      desc: 'Optional module calculating solar surplus utilization and awarding configurable SolarCredits per kWh, with estimated CO2 offsets based on Indian CEA grid factors.',
      tag: 'Green Incentive',
    },
    {
      icon: ShieldCheck,
      title: 'Electrical Capacity & Safety Reserve Guard',
      desc: 'Protects the building transformer by enforcing hard safety reserves. Dynamic load manager throttles EV charging whenever non-EV building demand spikes.',
      tag: 'Safety Guard',
    },
    {
      icon: FileSpreadsheet,
      title: 'Analytics & Working CSV Reports',
      desc: 'Complete auditability for society secretaries. View energy trends, charger utilization rates, and download formatted session receipts in CSV format.',
      tag: 'Reporting',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-green">Platform Capabilities</span>
          <h1 className="text-4xl font-extrabold text-navy-900 mt-2 mb-4">
            Comprehensive Features Built for Real Communities
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every feature in GridMitra connects to real backend APIs backed by PostgreSQL/SQLite persistence, ensuring transparent calculations and zero broken buttons.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="bg-white p-7 rounded-3xl border border-slate-200 shadow-soft hover:shadow-card transition-all">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-2xl bg-slate-50 text-navy-900 border border-slate-100">
                    <Icon className="w-6 h-6 text-brand-green" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {f.tag}
                  </span>
                </div>
                <h3 className="text-base font-bold text-navy-900 mb-2">{f.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
      <Footer />
    </div>
  );
};
