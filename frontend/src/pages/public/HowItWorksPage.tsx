import React from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export const HowItWorksPage: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Resident Submits Charging Request',
      desc: 'Select your registered EV, enter current and target battery percentage, specify departure time, and set urgency.',
    },
    {
      num: '02',
      title: 'FairShare AI Computes Schedule',
      desc: 'The deterministic scoring engine ranks the queue taking departure time, energy deficit, and past allocations into account.',
    },
    {
      num: '03',
      title: 'Capacity Manager Protects Transformer',
      desc: 'Active building load is continuously monitored against the safety reserve. Charging speeds adapt dynamically.',
    },
    {
      num: '04',
      title: 'Charging Executes Seamlessly',
      desc: 'Connect your vehicle at the assigned bay. Track live delivery, estimated completion, and earned SolarCredits in real time.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-green">Workflow</span>
          <h1 className="text-4xl font-extrabold text-navy-900 mt-2 mb-4">
            How GridMitra Coordinates Community EV Charging
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            From request submission to bill generation and solar credit redemption, GridMitra streamlines residential charging in 4 transparent steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {steps.map((s, i) => (
            <div key={i} className="p-6 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <div>
                <span className="text-3xl font-extrabold text-brand-green font-mono block mb-3">
                  {s.num}
                </span>
                <h3 className="text-base font-bold text-navy-900 mb-2">{s.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <NavLink
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-navy-900 text-white font-bold text-xs shadow-soft"
          >
            Try It Now with Demo Accounts <ArrowRight className="w-4 h-4" />
          </NavLink>
        </div>
      </div>
      <Footer />
    </div>
  );
};
