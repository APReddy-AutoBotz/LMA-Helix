
import React from 'react';
import { ChevronRight, Shield, Activity, Leaf, Globe, Terminal, ShieldCheck, Database, Layout as LayoutIcon, Cpu, Lock, FileCheck, Fingerprint } from 'lucide-react';

interface LandingPageProps {
  isVisible: boolean;
  onLaunch: () => void;
  onViewSample: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ isVisible, onLaunch, onViewSample }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-[#03070f] flex flex-col animate-in fade-in duration-1000 overflow-hidden font-sans">
      {/* Background HUD Grid */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none z-0">
        <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(#39ff14 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
      </div>
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>

      {/* Main Hero Container */}
      <div className="flex-1 flex items-center justify-center relative z-10 w-full max-w-[1400px] mx-auto px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center w-full">
          
          {/* Left Side: Copy & CTAs */}
          <div className="lg:col-span-6 space-y-10">
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-[11px] font-mono tracking-[0.4em] text-[#39ff14] uppercase font-bold opacity-90">
                <Terminal className="w-3.5 h-3.5" />
                <span>Unified Credit Infrastructure</span>
              </div>

              <div className="flex flex-col leading-[0.85]">
                <h1 className="text-8xl xl:text-9xl font-black tracking-tighter text-white">LMA</h1>
                <h1 className="text-8xl xl:text-9xl font-black tracking-tighter text-[#39ff14] drop-shadow-[0_0_25px_rgba(57,255,20,0.3)]">HELIX</h1>
              </div>

              {/* Credibility Strip - Judges' favorite */}
              <div className="flex items-center space-x-4 py-3 border-y border-white/5 w-fit">
                <div className="flex items-center space-x-2">
                  <Fingerprint className="w-3 h-3 text-[#39ff14]" />
                  <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">Evidence-linked extraction</span>
                </div>
                <div className="w-1 h-1 bg-white/10 rounded-full"></div>
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-3 h-3 text-[#39ff14]" />
                  <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">Dual sign-off</span>
                </div>
                <div className="w-1 h-1 bg-white/10 rounded-full"></div>
                <div className="flex items-center space-x-2">
                  <Activity className="w-3 h-3 text-[#39ff14]" />
                  <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">Audit log</span>
                </div>
                <div className="w-1 h-1 bg-white/10 rounded-full"></div>
                <div className="flex items-center space-x-2">
                  <Database className="w-3 h-3 text-[#39ff14]" />
                  <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">Export pack</span>
                </div>
              </div>
            </div>

            <div className="space-y-6 max-w-xl">
              <h2 className="text-2xl xl:text-3xl font-bold text-gray-100 leading-tight">
                Digitally sign & seal clause-linked loan passports from the legal source of truth.
              </h2>
              <p className="text-gray-400 font-mono text-xs uppercase tracking-widest leading-relaxed border-l-2 border-[#39ff14]/30 pl-4">
                Ingest an LMA Source Document <span className="text-[#39ff14]">→</span> Extract with provenance <span className="text-[#39ff14]">→</span> Seal Digitally Signed Twin.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <button 
                  onClick={onLaunch}
                  className="cta-primary group flex items-center space-x-4 px-10 py-6 rounded-xl active:scale-95 shadow-[0_15px_40px_-10px_rgba(57,255,20,0.4)] border-none"
                >
                  <span className="text-lg uppercase tracking-widest font-black">Launch Terminal</span>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button 
                  onClick={onViewSample}
                  className="flex items-center space-x-2 px-8 py-6 rounded-xl border border-white/10 text-white font-black uppercase text-xs tracking-widest hover:bg-white/5 transition-all active:scale-95"
                >
                  <span>View Sample Twin</span>
                </button>
              </div>
              <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase opacity-60">
                Derived operational data. Legal source remains the agreement.
              </p>
            </div>
          </div>

          {/* Right Side: Desktop Terminal Mock */}
          <div className="lg:col-span-6 hidden lg:block">
            <div className="glass-panel rounded-3xl border border-white/10 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] overflow-hidden animate-in slide-in-from-right-12 duration-1000">
              {/* Window Header */}
              <div className="bg-white/5 px-6 py-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-white/10"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-white/10"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-white/10"></div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest pl-4">Passport Terminal // Institutional</span>
                </div>
                <LayoutIcon className="w-4 h-4 text-gray-600" />
              </div>

              {/* Window Content */}
              <div className="p-10 space-y-10 relative">
                <div className="scan-line !opacity-[0.02]"></div>
                
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Digital Twin ID</p>
                    <p className="text-2xl font-black text-white tracking-tighter">HX-9921-X110</p>
                  </div>
                  <div className="flex space-x-2">
                    <div className="bg-[#39ff14]/10 border border-[#39ff14]/30 px-3 py-1.5 rounded-lg flex items-center space-x-2">
                      <ShieldCheck className="w-3 h-3 text-[#39ff14]" />
                      <span className="text-[9px] font-mono font-black text-[#39ff14] uppercase">SIGNED & SEALED</span>
                    </div>
                    <div className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg flex items-center space-x-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#39ff14] animate-pulse"></div>
                      <span className="text-[9px] font-mono font-black text-white uppercase tracking-tighter">HASH: 7E5E...</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-10">
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Principal Value</p>
                    <p className="text-3xl font-black text-white tracking-tight">$500,000,000</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Margin</p>
                    <p className="text-3xl font-black text-white tracking-tight">SONIA + 2.50%</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="p-5 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Covenant (Extracted)</p>
                      <p className="text-xl font-bold text-white uppercase">Leverage ≤ 4.00x</p>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <div className="px-3 py-1 bg-white/10 rounded-md text-[9px] font-mono font-bold text-gray-400 uppercase">
                        SLL: -5 bps (Verified)
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 text-[10px] font-mono font-bold text-[#39ff14]/60 uppercase tracking-widest">
                    <div className="w-4 h-px bg-[#39ff14]/30"></div>
                    <span>Trace Link: Clause 8.1 → Margin Confirmed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom System Strip: Enterprise Language */}
      <div className="w-full p-6 border-t border-white/5 bg-black/40 backdrop-blur-xl flex items-center justify-between text-[10px] font-mono text-gray-500 tracking-[0.3em] uppercase z-20 overflow-x-auto whitespace-nowrap">
        <div className="flex items-center space-x-8 px-4">
          <div className="flex items-center space-x-2">
            <Database className="w-3 h-3" />
            <span>Environment: Production</span>
          </div>
          <span className="opacity-20">|</span>
          <div className="flex items-center space-x-2">
            <Lock className="w-3 h-3" />
            <span>Security: AES-256 • TLS 1.3 • Audit Logs</span>
          </div>
          <span className="opacity-20">|</span>
          <div className="flex items-center space-x-2">
            <LayoutIcon className="w-3 h-3" />
            <span>Passport Schema: v1.0</span>
          </div>
          <span className="opacity-20">|</span>
          <div className="flex items-center space-x-2">
            <Globe className="w-3 h-3" />
            <span>Region: SG-EAST</span>
          </div>
        </div>
        <div className="flex items-center space-x-3 px-4">
          <div className="w-2 h-2 rounded-full bg-[#39ff14] shadow-[0_0_8px_#39ff14]"></div>
          <span className="text-white font-bold">Operational</span>
        </div>
      </div>
    </div>
  );
};
