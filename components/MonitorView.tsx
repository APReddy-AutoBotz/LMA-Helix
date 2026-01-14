
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid } from 'recharts';
import { Calculator, ShieldCheck, Database, AlertCircle, History, TrendingUp, TrendingDown, Layout, Plus, CheckCircle, X, Search, RefreshCw, Zap, AlertTriangle } from 'lucide-react';
// Corrected import path for shared types
import { LoanPassport, Covenant } from '../types';
import { StatusSpine } from './StatusSpine';
import { Banner } from './Banner';

interface MonitorViewProps {
  passport: LoanPassport;
  setPassport: (updated: LoanPassport) => void;
  onAudit: (event: any) => void;
  onNavigate: (step: string) => void;
}

const TEMPLATE_LIBRARY = [
  { id: 'T-LEV', name: 'Leverage Ratio', formula: 'Net Debt / EBITDA', comparator: '<=' as const, frequency: 'Quarterly', threshold: '4.00x' },
  { id: 'T-ICR', name: 'Interest Cover', formula: 'EBITDA / Interest', comparator: '>=' as const, frequency: 'Quarterly', threshold: '3.00x' },
  { id: 'T-DSCR', name: 'Debt Service Cover', formula: 'Cash Flow / Debt Service', comparator: '>=' as const, frequency: 'Semi-Annual', threshold: '1.25x' },
  { id: 'T-LIQ', name: 'Minimum Liquidity', formula: 'Cash + Undrawn RCF', comparator: '>=' as const, frequency: 'Monthly', threshold: '$25,000,000' }
];

export const MonitorView: React.FC<MonitorViewProps> = ({ passport, setPassport, onAudit, onNavigate }) => {
  const [activeCovenantId, setActiveCovenantId] = useState<string | null>(passport.covenants[0]?.covenant_id || null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [netDebt, setNetDebt] = useState(150000000);
  const [ebitda, setEbitda] = useState(40000000);
  const [testDate, setTestDate] = useState("2025-Q1");

  const activeCovenant = passport.covenants.find(c => c.covenant_id === activeCovenantId);
  const threshold = activeCovenant?.threshold_value || 4.0;
  
  const currentLeverage = Number((netDebt / ebitda).toFixed(2));
  const headroom = Number(((threshold - currentLeverage) / threshold * 100).toFixed(1));
  const status = currentLeverage > threshold ? "Breach" : (currentLeverage > threshold * 0.9 ? "Watch" : "Compliant");
  
  const stage = passport.passport_meta.stage || 'monitoring';

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'Compliant': return 'text-[#39ff14] bg-[#39ff14]/10 border-[#39ff14]/20';
      case 'Watch': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'Breach': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-gray-500 bg-white/5 border-white/10';
    }
  };

  const handleLiveSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      const randomNetDebt = 140000000 + Math.random() * 20000000;
      const randomEbitda = 35000000 + Math.random() * 10000000;
      setNetDebt(Math.round(randomNetDebt));
      setEbitda(Math.round(randomEbitda));
      setIsSyncing(false);
      onAudit({ action: "api_sync", passport_id: passport.passport_meta.passport_id, version: passport.passport_meta.version, notes: "Automated ERP Data Sync Complete." });
    }, 2000);
  };

  const handleRunTest = () => {
    if (!activeCovenantId) return;
    const updated = JSON.parse(JSON.stringify(passport));
    const covenant = updated.covenants.find((c: any) => c.covenant_id === activeCovenantId);
    if (!covenant) return;

    covenant.history.push({
      test_date: testDate,
      inputs: { net_debt: netDebt, ebitda: ebitda },
      computed_value: currentLeverage,
      status: status as any,
      received_at: new Date().toISOString(),
      source: "manual"
    });
    covenant.status_latest = status as any;
    
    setPassport(updated);
    onAudit({ action: "monitor_input", passport_id: passport.passport_meta.passport_id, version: passport.passport_meta.version, notes: `Covenant ${covenant.name} tested for ${testDate}. Result: ${status}. Leverage: ${currentLeverage}x` });
  };

  const handleAddFromTemplate = (template: typeof TEMPLATE_LIBRARY[0]) => {
    const newCov: Covenant = {
      covenant_id: `COV-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
      name: template.name,
      formula: template.formula,
      threshold_value: parseFloat(template.threshold.replace(/[^0-9.]/g, '')) || 0,
      threshold_display: template.threshold,
      comparator: template.comparator,
      test_frequency: template.frequency,
      clause_ref: { value: template.threshold, confidence: 1, clause_id: "Auto-mapped", doc_id: "TEMPLATE", page_number: 1, anchor_quote: "Template Mapping", evidence_explain: "Mapped from institutional template library.", extraction_method: "Manual", reviewer_state: "accepted", model_version: "n/a" },
      status_latest: "Compliant",
      history: []
    };
    
    const updated = { ...passport };
    updated.covenants.push(newCov);
    setPassport(updated);
    setActiveCovenantId(newCov.covenant_id);
    setShowLibrary(false);
  };

  const chartData = activeCovenant?.history.map(h => ({ date: h.test_date, value: h.computed_value })) || [];

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700">
      <StatusSpine currentStage={stage} onNavigate={onNavigate} />

      {status === 'Breach' ? (
        <div className="bg-red-500/10 border border-red-500/30 p-6 rounded-[32px] flex items-center justify-between animate-in slide-in-from-top-4">
           <div className="flex items-center space-x-6">
              <div className="p-4 bg-red-500 text-white rounded-2xl shadow-[0_0_30px_rgba(239,68,68,0.4)]">
                 <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                 <h4 className="text-xl font-black uppercase tracking-tighter text-white">Critical Covenant Breach</h4>
                 <p className="text-[10px] font-mono text-red-500 uppercase tracking-widest font-black">LEVERAGE EXCEEDS {threshold}x THRESHOLD • IMMEDIATE TRIAGE REQUIRED</p>
              </div>
           </div>
           <button onClick={() => onNavigate('operations')} className="px-8 py-3 bg-red-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 shadow-lg">Raise Exception</button>
        </div>
      ) : stage === 'monitoring' && (
        <Banner type="ops" message="Run financial test and log covenant outcome to maintain audit compliance." />
      )}

      <div className="flex justify-between items-end px-2">
        <div className="space-y-2">
          <h1 className="text-4xl font-black uppercase tracking-tighter">Covenant Desk</h1>
          <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">LMA Digital Performance Monitoring</p>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={handleLiveSync}
            disabled={isSyncing}
            className="flex items-center space-x-3 px-6 py-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl text-[10px] font-black uppercase tracking-widest text-blue-400 hover:bg-blue-500/20 transition-all disabled:opacity-50"
          >
            {isSyncing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
            <span>Sync ERP Feed</span>
          </button>
          <button 
            onClick={() => setShowLibrary(true)}
            className="flex items-center space-x-3 px-6 py-4 bg-[#39ff14]/10 border border-[#39ff14]/30 rounded-2xl text-[10px] font-black uppercase tracking-widest text-[#39ff14] hover:bg-[#39ff14]/20 transition-all"
          >
            <Plus className="w-5 h-5" />
            <span>Templates</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-6">
           <div className="space-y-4">
              {passport.covenants.map(c => (
                <button 
                  key={c.covenant_id}
                  onClick={() => setActiveCovenantId(c.covenant_id)}
                  className={`w-full text-left p-6 rounded-3xl border transition-all ${activeCovenantId === c.covenant_id ? 'bg-[#39ff14]/10 border-[#39ff14]/40 scale-[1.02] shadow-2xl relative overflow-hidden' : 'bg-white/5 border-white/5 hover:border-white/20'}`}
                >
                   {activeCovenantId === c.covenant_id && <div className="absolute top-0 left-0 w-1 h-full bg-[#39ff14]"></div>}
                   <div className="flex justify-between items-start mb-4">
                      <div className="space-y-1">
                        <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">{c.covenant_id}</p>
                        <h4 className="text-lg font-bold text-white">{c.name}</h4>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-[9px] font-mono font-black uppercase ${getStatusColor(c.status_latest)}`}>
                        {c.status_latest}
                      </div>
                   </div>
                   <p className="text-xs text-gray-500 font-mono">Limit: {c.threshold_display}</p>
                </button>
              ))}
              {passport.covenants.length === 0 && (
                <div className="py-12 text-center glass-panel rounded-3xl border-dashed border-white/5 opacity-40">
                  <p className="text-[10px] font-mono text-gray-500 uppercase">No active monitors</p>
                </div>
              )}
           </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
           {activeCovenant ? (
             <>
               <div className="glass-panel p-10 rounded-[40px] flex flex-col space-y-8">
                  <div className="flex justify-between items-center">
                     <div className="space-y-1">
                        <h3 className="text-sm font-black uppercase tracking-widest text-white/60">Trend Analysis</h3>
                        <p className="text-[9px] font-mono text-gray-500 uppercase">Leverage Ratio vs {activeCovenant.threshold_display} Limit</p>
                     </div>
                     <div className="flex flex-col items-end">
                        <span className="text-[10px] font-mono font-black text-gray-500 uppercase tracking-widest">Current Headroom</span>
                        <p className={`text-4xl font-black ${headroom < 0 ? 'text-red-500' : 'text-[#39ff14]'}`}>{headroom}%</p>
                     </div>
                  </div>
                  <div className="h-80 w-full bg-black/20 rounded-3xl p-6 border border-white/5">
                     <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                           <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                           <XAxis 
                             dataKey="date" 
                             stroke="#ffffff20" 
                             fontSize={10} 
                             tickFormatter={(v) => v.toUpperCase()}
                             tick={{ fill: '#6b7280', fontWeight: 'bold' }} 
                             axisLine={false}
                             tickLine={false}
                           />
                           <YAxis 
                             stroke="#ffffff20" 
                             fontSize={10} 
                             domain={[0, threshold * 1.5]}
                             tick={{ fill: '#6b7280', fontWeight: 'bold' }}
                             axisLine={false}
                             tickLine={false}
                           />
                           <Tooltip 
                             contentStyle={{ background: '#0a111f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontSize: '10px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }} 
                             itemStyle={{ fontWeight: 'black', textTransform: 'uppercase' }}
                           />
                           <ReferenceLine y={threshold} stroke="#ef4444" strokeDasharray="5 5" label={{ position: 'top', value: 'LIMIT', fill: '#ef4444', fontSize: 9, fontWeight: 'bold' }} />
                           <Line type="monotone" dataKey="value" stroke="#39ff14" strokeWidth={4} dot={{ fill: '#39ff14', r: 6, strokeWidth: 2, stroke: '#03070f' }} activeDot={{ r: 8, strokeWidth: 0 }} animationDuration={1000} />
                        </LineChart>
                     </ResponsiveContainer>
                  </div>
               </div>

               <div className="glass-panel p-10 rounded-[40px] space-y-8">
                  <div className="flex items-center space-x-3 text-gray-500 border-b border-white/5 pb-4">
                    <Calculator className="w-5 h-5" />
                    <h3 className="text-sm font-black uppercase tracking-widest">Institutional Compliance Test</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                     <div className="space-y-3">
                       <label className="text-[10px] font-mono font-black text-gray-500 uppercase flex justify-between">
                         <span>Net Debt ($)</span>
                         <span className="text-blue-400">Verified Ledger</span>
                       </label>
                       <input type="number" value={netDebt} onChange={e => setNetDebt(Number(e.target.value))} className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-2xl font-black text-white outline-none focus:border-[#39ff14] transition-all" />
                     </div>
                     <div className="space-y-3">
                       <label className="text-[10px] font-mono font-black text-gray-500 uppercase flex justify-between">
                         <span>EBITDA ($)</span>
                         <span className="text-blue-400">P&L Snapshot</span>
                       </label>
                       <input type="number" value={ebitda} onChange={e => setEbitda(Number(e.target.value))} className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-2xl font-black text-white outline-none focus:border-[#39ff14] transition-all" />
                     </div>
                  </div>
                  <div className="flex justify-between items-center pt-8 border-t border-white/5">
                     <div className="flex items-center space-x-4">
                        <select value={testDate} onChange={e => setTestDate(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[10px] font-mono text-white outline-none font-black hover:bg-white/10 cursor-pointer">
                           <option value="2025-Q1">PERIOD: 2025-Q1</option>
                           <option value="2025-Q2">PERIOD: 2025-Q2</option>
                           <option value="2025-Q3">PERIOD: 2025-Q3</option>
                        </select>
                        <div className="flex flex-col">
                           <span className="text-[9px] font-black text-[#39ff14] uppercase">Live Computed Leverage</span>
                           <span className="text-xl font-black text-white">{currentLeverage}x</span>
                        </div>
                     </div>
                     <button onClick={handleRunTest} className="cta-primary px-10 py-5 rounded-2xl text-xs font-black uppercase tracking-widest shadow-[0_15px_30px_-10px_rgba(57,255,20,0.4)]">Execute Audit Test</button>
                  </div>
               </div>
             </>
           ) : (
             <div className="h-full min-h-[500px] flex flex-col items-center justify-center glass-panel rounded-[40px] border-dashed border-white/5 opacity-50 space-y-6">
                <Database className="w-20 h-20 text-gray-800" />
                <div className="text-center space-y-2">
                   <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">Select Monitor from Queue</p>
                   <p className="text-[9px] font-mono text-gray-700 uppercase">Institutional Covenants are Clause-Linked</p>
                </div>
             </div>
           )}
        </div>
      </div>

      {showLibrary && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[500] p-10 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="max-w-4xl w-full glass-panel p-12 rounded-[50px] border-[#39ff14]/30 space-y-10 relative overflow-hidden">
              <button onClick={() => setShowLibrary(false)} className="absolute top-10 right-10 text-gray-500 hover:text-white transition-colors">
                <X className="w-10 h-10" />
              </button>
              <h2 className="text-4xl font-black uppercase tracking-tighter text-white">Template Library</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {TEMPLATE_LIBRARY.map(t => (
                   <button 
                    key={t.id}
                    onClick={() => handleAddFromTemplate(t)}
                    className="flex items-center justify-between p-8 bg-white/[0.03] border border-white/5 rounded-3xl text-left hover:border-[#39ff14]/50 hover:bg-[#39ff14]/5 transition-all group"
                   >
                      <div className="space-y-1">
                        <p className="text-[10px] font-mono text-[#39ff14] uppercase tracking-widest font-black">{t.id}</p>
                        <h4 className="text-xl font-bold text-white uppercase tracking-tight group-hover:text-[#39ff14]">{t.name}</h4>
                        <p className="text-[9px] font-mono text-gray-500 uppercase">{t.formula}</p>
                      </div>
                      <Plus className="w-6 h-6 text-gray-700 group-hover:text-[#39ff14] transition-colors" />
                   </button>
                 ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
