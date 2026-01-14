
import React, { useState } from 'react';
import {
  Leaf, Award, Globe, BadgePercent, ShieldCheck, Calendar,
  FileCheck, Info, TrendingDown, ArrowRight, Gauge,
  CheckCircle2, AlertCircle, History, ExternalLink,
  Zap, ArrowDownRight, ArrowUpRight, Search
} from 'lucide-react';
import { LoanPassport, ESGSLL, ESGKPI, ESGRatchet } from '../types';
import { StatusSpine } from './StatusSpine';
import { Banner } from './Banner';

interface ESGViewProps {
  passport: LoanPassport;
  setPassport: (updated: LoanPassport) => void;
  onAudit: (event: any) => void;
  onNavigate: (step: string) => void;
}

const ComplianceChecklist = () => {
  const checks = [
    { label: "LMA Sustainability-Linked Principles (SLBP) Matched", status: "VERIFIED" },
    { label: "External Reviewer Assurance Artifact Attached", status: "VERIFIED" },
    { label: "KPI Baseline Methodology Validated", status: "VERIFIED" },
    { label: "Reporting Frequency Alignment (Annual Audit)", status: "PENDING" },
  ];

  return (
    <div className="glass-panel p-6 rounded-[32px] border-white/5 space-y-4">
      <div className="flex items-center space-x-2 text-cyan-400 mb-2">
        <ShieldCheck className="w-4 h-4" />
        <span className="text-[10px] font-black uppercase tracking-widest">Institutional Compliance Audit</span>
      </div>
      <div className="space-y-3">
        {checks.map((check, idx) => (
          <div key={idx} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-1.5 h-1.5 rounded-full ${check.status === 'VERIFIED' ? 'bg-[#39ff14]' : 'bg-amber-500 animate-pulse'}`}></div>
              <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">{check.label}</span>
            </div>
            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${check.status === 'VERIFIED' ? 'text-[#39ff14] bg-[#39ff14]/10' : 'text-amber-500 bg-amber-500/10'}`}>
              {check.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ESGView: React.FC<ESGViewProps> = ({ passport, setPassport, onAudit, onNavigate }) => {
  const [focusedKpi, setFocusedKpi] = useState<string | null>(null);
  const stage = passport.passport_meta.stage || 'risk_verify';

  const handleToggleSimulated = () => {
    const updated = { ...passport };
    const isNowSimulated = !updated.esg_sll.detected;

    if (isNowSimulated) {
      updated.esg_sll = {
        detected: true,
        mode: "simulated",
        score: 84,
        kpis: [{
          kpi_id: "KPI-CARB",
          name: "Carbon Intensity",
          baseline: "100.0",
          target: "95.0",
          unit: "tCO2e/MWh",
          test_date: "2024-12-31",
          current_value: "94.0 tCO2e/MWh",
          delta_vs_baseline: "-6.0%",
          status: "TARGET MET",
          evidence: {
            clauseRef: "Schedule 9, Part 2",
            page: 54,
            quote: "The Borrower shall ensure Carbon Intensity does not exceed 95 tCO2e/MWh..."
          }
        }, {
          kpi_id: "KPI-BIO",
          name: "Biodiversity Index",
          baseline: "80.0",
          target: "85.0",
          unit: "Index pts",
          test_date: "2024-12-31",
          current_value: "82.5",
          delta_vs_baseline: "+2.5",
          status: "BEHIND TARGET",
          evidence: { clauseRef: "Schedule 8", page: 43, quote: "The Borrower shall maintain a Biodiversity Index score of 85.0..." }
        }],
        ratchets: [
          { date: "2024-01-01", adjustment_bps: 0, reason: "Baseline Set", status: "APPLIED" },
          { date: "2025-01-01", adjustment_bps: -5, reason: "Carbon Target Met", status: "APPLIED" },
          { date: "2026-01-01", adjustment_bps: -2.5, reason: "Projected Reduction", status: "PROJECTED" },
        ],
        verification: {
          required: true,
          artifact: { type: "Auditor Assurance Note", filename: "assurance_note_kpmg.pdf", verifier: "KPMG Global", uploaded_at: new Date().toISOString() }
        },
        pricing_adjustment: {
          margin_step_bps: -5,
          before_margin_display: "3.25%",
          after_margin_display: "3.20%",
          effective_from: "2025-01-01"
        }
      };
    } else {
      updated.esg_sll = {
        detected: false,
        mode: "none",
        kpis: [],
        verification: { required: false },
        pricing_adjustment: {
          margin_step_bps: 0,
          before_margin_display: "2.50%",
          after_margin_display: "2.50%",
          effective_from: new Date().toISOString()
        }
      };
    }

    setPassport(updated);
    onAudit({
      action: isNowSimulated ? "ESG_SIM_START" : "ESG_SIM_STOP",
      notes: isNowSimulated ? "Sustainability Protocol Activated" : "ESG Mode Reset to Default"
    });
  };

  const { esg_sll } = passport;

  const renderValueAndUnit = (fullString: string, mainClass: string) => {
    if (!fullString) return null;
    const parts = fullString.split(' ');
    const value = parts[0];
    const unit = parts.slice(1).join(' ');

    return (
      <div className="flex flex-col">
        <span className={mainClass}>{value}</span>
        {unit && <span className="text-[10px] font-mono text-gray-400 uppercase tracking-tight -mt-1">{unit}</span>}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
      <StatusSpine currentStage={stage} onNavigate={onNavigate} />

      {stage === 'risk_verify' && (
        <Banner type="risk" message="Attach verification artifact or mark evidence as pending to clear risk queue." />
      )}

      {/* Header with Scorecard */}
      <div className="flex flex-col lg:flex-row justify-between items-center gap-10">
        <div className="space-y-6 text-center lg:text-left">
          <div className="w-20 h-20 bg-[#39ff14]/10 rounded-full flex items-center justify-center border border-[#39ff14]/30 shadow-[0_0_40px_rgba(57,255,20,0.1)] mx-auto lg:mx-0">
            <Leaf className="w-10 h-10 text-[#39ff14]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-5xl font-black uppercase tracking-tighter">Sustainability Ledger</h1>
            <p className="text-gray-500 font-mono text-xs uppercase tracking-widest border-l-2 border-[#39ff14]/30 pl-4 mx-auto lg:mx-0 w-fit">LMA Helix Green Compliance Engine</p>
          </div>

          <div className="flex items-center space-x-6 bg-white/5 px-8 py-4 rounded-3xl border border-white/10 mx-auto lg:mx-0 w-fit">
            <span className={`text-[11px] font-mono font-black uppercase tracking-widest transition-colors ${!esg_sll.detected ? 'text-white' : 'text-gray-600'}`}>Standard</span>
            <button onClick={handleToggleSimulated} className={`relative w-14 h-7 rounded-full transition-all ${esg_sll.detected ? 'bg-[#39ff14]' : 'bg-gray-700'}`}>
              <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-all ${esg_sll.detected ? 'translate-x-7' : ''}`}></div>
            </button>
            <span className={`text-[11px] font-mono font-black uppercase tracking-widest transition-colors ${esg_sll.detected ? 'text-[#39ff14]' : 'text-gray-600'}`}>SLL Active</span>
          </div>
        </div>

        {esg_sll.detected && (
          <div className="glass-panel p-8 rounded-[48px] border-[#39ff14]/20 flex items-center space-x-8 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-[#39ff14]/5 to-transparent pointer-events-none"></div>
            <div className="relative z-10 space-y-2">
              <p className="text-[10px] font-mono text-gray-500 uppercase tracking-[0.2em] font-bold">Helix ESG Health Score</p>
              <div className="flex items-end space-x-2">
                <h2 className="text-7xl font-black text-white tracking-tighter leading-none">{esg_sll.score}</h2>
                <span className="text-2xl font-black text-[#39ff14] pb-1">/100</span>
              </div>
              <div className="flex items-center space-x-2 text-[#39ff14]/60 text-[8px] font-mono font-black uppercase tracking-widest">
                <Zap className="w-3 h-3 text-[#39ff14]" />
                <span>Institutional Alpha Tier</span>
              </div>
            </div>
            <div className="w-32 h-32 relative hidden sm:block">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="50" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                <circle cx="64" cy="64" r="50" fill="transparent" stroke="#39ff14" strokeWidth="12" strokeDasharray="314" strokeDashoffset={314 - (314 * (esg_sll.score || 0) / 100)} className="transition-all duration-1000 ease-out" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <Gauge className="w-8 h-8 text-[#39ff14]/20" />
              </div>
            </div>
          </div>
        )}
      </div>

      {!esg_sll.detected ? (
        <div className="glass-panel rounded-[40px] p-24 flex flex-col items-center text-center space-y-8 border-dashed border-white/10 opacity-60">
          <Info className="w-16 h-16 text-gray-700" />
          <div className="space-y-2">
            <h3 className="text-3xl font-bold uppercase tracking-tight">Provenance Missing</h3>
            <p className="text-gray-500 max-w-md mx-auto leading-relaxed text-sm">Reviewable SLL clauses not found in primary agreement metadata. Activate simulation to view Green Lending workflow.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main KPI Explorer */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-xl font-black uppercase tracking-tighter text-white">KPI Performance Trace</h3>
              <div className="flex items-center space-x-2 text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                <History className="w-4 h-4" />
                <span>Last Auditor Check: 14h ago</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {esg_sll.kpis.map((kpi) => (
                <div
                  key={kpi.kpi_id}
                  onMouseEnter={() => setFocusedKpi(kpi.kpi_id)}
                  className={`glass-panel p-8 rounded-[36px] border transition-all relative overflow-hidden group ${focusedKpi === kpi.kpi_id ? 'border-[#39ff14]/40 bg-[#39ff14]/5' : 'border-white/5 hover:border-white/20'}`}
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-3">
                        <span className="text-[10px] font-mono text-[#39ff14] font-black uppercase tracking-[0.2em]">{kpi.kpi_id}</span>
                        <h4 className="text-xl font-black text-white uppercase tracking-tight">{kpi.name}</h4>
                      </div>
                      <div className="flex items-center space-x-2 text-[9px] font-mono text-gray-500 uppercase tracking-widest cursor-pointer hover:text-cyan-400 transition-colors">
                        <Search className="w-3 h-3" />
                        <span>Source: {kpi.evidence?.clauseRef} • Page {kpi.evidence?.page}</span>
                      </div>
                    </div>
                    <div className="px-4 py-2 bg-[#39ff14]/10 border border-[#39ff14]/20 rounded-xl text-[10px] font-black text-[#39ff14] uppercase tracking-widest">
                      {kpi.status}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-8">
                    <div className="space-y-1">
                      <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Baseline</p>
                      <p className="text-2xl font-black text-white/50">{kpi.baseline}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">LMA Target</p>
                      <p className="text-2xl font-black text-[#39ff14]">{kpi.target}</p>
                    </div>
                    <div className="space-y-1 border-l border-white/10 pl-8">
                      <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Observation</p>
                      <div className="flex items-end space-x-2">
                        <p className="text-3xl font-black text-white leading-none">{kpi.current_value.split(' ')[0]}</p>
                        <span className="text-[10px] font-mono text-gray-500 uppercase mb-0.5">{kpi.current_value.split(' ').slice(1).join(' ')}</span>
                      </div>
                    </div>
                  </div>

                  {focusedKpi === kpi.kpi_id && (
                    <div className="mt-6 pt-6 border-t border-white/10 animate-in slide-in-from-top-2 duration-300">
                      <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-1 font-bold">Trace Evidence Quote</p>
                      <p className="text-xs text-cyan-400/80 italic font-serif leading-relaxed">"{kpi.evidence?.quote}"</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ComplianceChecklist />
              <div className="glass-panel p-8 rounded-[32px] border-white/5 flex flex-col justify-center space-y-4">
                <div className="flex items-center space-x-3 text-amber-500">
                  <AlertCircle className="w-5 h-5" />
                  <h5 className="text-[10px] font-black uppercase tracking-widest font-bold">Auditor Action Required</h5>
                </div>
                <p className="text-[11px] text-gray-400 leading-relaxed font-mono uppercase">
                  The <span className="text-white">Assurance Note v2025</span> must be verified against the baseline calculation by the <span className="text-white">Risk Officer</span> to seal this period.
                </p>
                <button className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/10 transition-all">Upload Evidence Artifact</button>
              </div>
            </div>
          </div>

          {/* Side: Ratchet Timeline & Pricing */}
          <div className="lg:col-span-4 space-y-8">
            <div className="glass-panel p-8 rounded-[40px] border-[#39ff14]/30 shadow-2xl space-y-8">
              <div className="space-y-2">
                <h4 className="text-lg font-black uppercase tracking-tighter text-white">SLL Pricing Lever</h4>
                <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Sustainability-Linked Adjustment</p>
              </div>

              <div className="flex flex-col items-center text-center space-y-4 py-4">
                <div className="text-6xl font-black text-[#39ff14] tracking-tighter">
                  {esg_sll.pricing_adjustment.margin_step_bps} bps
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">Institutional Margin Delta</p>
                  <div className="flex items-center space-x-3 text-lg font-black font-mono">
                    <span className="opacity-40">{esg_sll.pricing_adjustment.before_margin_display}</span>
                    <ArrowRight className="w-4 h-4 text-[#39ff14]" />
                    <span className="text-white underline underline-offset-4 decoration-[#39ff14] decoration-2">{esg_sll.pricing_adjustment.after_margin_display}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 px-1 border-l-2 border-[#39ff14] ml-1">Ratchet Chronology</p>
                <div className="relative pl-6 space-y-6">
                  <div className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-white/5"></div>
                  {esg_sll.ratchets?.map((r, i) => (
                    <div key={i} className="relative">
                      <div className={`absolute -left-[23px] top-1 w-3 h-3 rounded-full border-2 border-[#03070f] z-10 ${r.status === 'APPLIED' ? 'bg-[#39ff14]' : 'bg-gray-800 animate-pulse'}`}></div>
                      <div className="space-y-1">
                        <p className={`text-[9px] font-mono font-bold ${r.status === 'APPLIED' ? 'text-gray-400' : 'text-amber-500 uppercase'}`}>
                          {new Date(r.date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })} • {r.status}
                        </p>
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] font-black text-white uppercase tracking-tight">{r.reason}</span>
                          <span className={`text-[10px] font-black ${r.adjustment_bps < 0 ? 'text-[#39ff14]' : 'text-gray-500'}`}>
                            {r.adjustment_bps > 0 ? '+' : ''}{r.adjustment_bps} bps
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 space-y-4">
                <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-widest">
                  <span className="text-gray-500">Verifier Node</span>
                  <span className="text-white font-bold">{esg_sll.verification.artifact?.verifier}</span>
                </div>
                <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-widest">
                  <span className="text-gray-500">Certificate</span>
                  <span className="text-cyan-400 flex items-center space-x-1 cursor-pointer">
                    <FileCheck className="w-3 h-3" />
                    <span className="underline">{esg_sll.verification.artifact?.filename}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="glass-panel p-8 rounded-[40px] border-white/5 space-y-4 opacity-50">
              <div className="flex items-center space-x-3 text-gray-400">
                <Globe className="w-5 h-5" />
                <h4 className="text-[10px] font-black uppercase tracking-widest">Secondary Market Impact</h4>
              </div>
              <p className="text-[10px] text-gray-500 leading-relaxed font-mono uppercase">
                Green Pricing Adjustment status is broadcast to all <span className="text-white">Syndicate Nodes</span>. Effective: <span className="text-white">JAN 2026</span>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
