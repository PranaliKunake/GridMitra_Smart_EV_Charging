import React from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { ShieldCheck, Heart, MapPin, Zap } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-green">About GridMitra</span>
          <h1 className="text-4xl font-extrabold text-navy-900 mt-2 mb-4">
            Designed for Mumbai&apos;s Urban Residential Landscape
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Residential EV charging in India presents unique realities: compact podium parking, limited transformer headroom, high peak electricity tariffs, and a rapid surge in both 2-wheeler and 4-wheeler EVs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200">
            <ShieldCheck className="w-8 h-8 text-brand-green mb-4" />
            <h3 className="text-base font-bold text-navy-900 mb-2">Retrofit-Ready</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              We never mandate that societies rip and replace existing electrical cables or install proprietary chargers. GridMitra works with any standard AC or DC charger.
            </p>
          </div>

          <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200">
            <Zap className="w-8 h-8 text-sky-600 mb-4" />
            <h3 className="text-base font-bold text-navy-900 mb-2">Grid-First Principles</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Engineered to operate reliably 24/7 without assuming rooftop solar panels exist. When solar is added later, the platform enables SolarCredit tracking with a single toggle.
            </p>
          </div>

          <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200">
            <MapPin className="w-8 h-8 text-rose-600 mb-4" />
            <h3 className="text-base font-bold text-navy-900 mb-2">Mumbai-First Architecture</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Calibrated against real DISCOM billing tariffs (Tata Power, Adani, MSEDCL, BEST) and Mumbai society bylaws for transparent submeter billing.
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};
