
import React from 'react';
import { GitCompare, ArrowRight, Shield, Sparkles, AlertCircle, CheckCircle2, Info, ChevronRight, Calculator } from 'lucide-react';
// Corrected import path for shared types
import { LoanPassport, DeltaChange, ImpactEstimate } from '../types';

interface DiffViewerProps {
  original: LoanPassport;
  proposal: LoanPassport | null;
  delta: DeltaChange[];
  onAccept: () => void;
  onCancel: () => void;
}

const ImpactPanel: React.FC<{ impact: ImpactEstimate }> = ({ impact }) => (
  <div className="glass-panel p-8 rounded-[40px] border-[#39ff14]/30 bg-[#39ff14]/5 space-y-6">
    <div className="flex items-center space-x-3 text-[#39ff14]">
      <Calculator className="w-5 h-5" />
      <h3 className="text-sm font-black uppercase tracking-widest">Impact Computation</h3>
    </div>
    
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Amendment Analysis</p>
        <p className="text-xs text-white leading-relaxed">{impact.summaryText}</p>
      </div>
      
      <div className="p-4 bg-black/40 rounded-2xl border border-white/5 space-y-2">
        <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Calculated Variable</p>
        <p className="text-[11px] font-mono text-[#39ff14] font-black">{impact.calculationText}</p>
      </div>

      <div className="space-y-1">
        <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Basis for Estimate</p>
        <p className="text-[9px] font-serif italic text-gray-400 leading-relaxed">"{impact.assumptionsText}"</p>
      </div>
    </div>
  </div>
);

export const DiffViewer: React.FC<DiffViewerProps> = ({ original, delta, onAccept, onCancel }) => {
  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <div className="flex items-center space-x-3 text-[#39ff14]">
            <GitCompare className="w-8 h-8" />
            <h1 className="text-5xl font-black uppercase tracking-tighter">Delta Engine</h1>
          </div>
          <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">
            Comparing <span className="text-white">Passport v1.0</span> → <span className="text-[#39ff14]">Amendment No. 1</span>
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <button onClick={onCancel} className="px-8 py-4 border border-white/10 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-white/5 transition-all">Reject Amendment</button>
          <button onClick={onAccept} className="cta-primary px-10 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-[0_15px_30px_-10px_rgba(57,255,20,0.4)]">Apply Amendment to Passport v2.0</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-6">
          <h3 className="text-xl font-bold uppercase tracking-widest px-2">Proposed Structural Shifts</h3>
          
          {delta.map((change) => (
            <div key={change.fieldKey} className="glass-panel rounded-[40px] p-10 space-y-8 border-[#39ff14]/20">
               <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <h4 className="text-2xl font-black text-white tracking-tight uppercase">{change.label}</h4>
                    <div className="flex items-center space-x-2 text-[10px] font-mono text-gray-500 uppercase">
                       <Shield className="w-3.5 h-3.5" />
                       <span>Section {change.clauseRef} Delta</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-[#39ff14]/10 border border-[#39ff14]/30 rounded-lg text-[9px] font-black text-[#39ff14] uppercase tracking-widest">
                    {change.changeType}
                  </span>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
                  <div className="md:col-span-5 p-6 bg-red-500/5 border border-red-500/10 rounded-3xl space-y-2">
                     <p className="text-[9px] font-mono text-red-500/60 uppercase tracking-widest font-black">Pre-Amendment (v1)</p>
                     <p className="text-2xl font-bold text-red-500 line-through opacity-80">{change.beforeValue}</p>
                  </div>
                  
                  <div className="md:col-span-1 flex justify-center">
                    <ArrowRight className="w-6 h-6 text-[#39ff14] animate-pulse" />
                  </div>

                  <div className="md:col-span-5 p-6 bg-[#39ff14]/10 border border-[#39ff14]/30 rounded-3xl space-y-2">
                     <p className="text-[9px] font-mono text-[#39ff14] uppercase tracking-widest font-black">Post-Amendment (v2 Draft)</p>
                     <p className="text-4xl font-black text-[#39ff14]">{change.afterValue}</p>
                  </div>
               </div>

               <div className="flex items-center space-x-4 pt-4 text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#39ff14]" />
                    <span>Provenance Located: Amendment p2</span>
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full bg-white/10"></div>
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    <span>Requires Operational Re-approval</span>
                  </div>
               </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 space-y-6">
          {delta[0]?.impact && <ImpactPanel impact={delta[0].impact} />}
          
          <div className="glass-panel p-8 rounded-[40px] border-white/5 space-y-4">
             <h4 className="text-[10px] font-mono font-black text-gray-600 uppercase tracking-widest">Audit Metadata</h4>
             <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                <p className="text-[11px] font-bold text-white mb-2 uppercase">Artifact Synchronization</p>
                <div className="flex items-center space-x-3 text-[10px] font-mono text-gray-400">
                   <Info className="w-3.5 h-3.5" />
                   <span className="truncate">Amendment_No_1_Acme_Solar.pdf</span>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
