
import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, ChevronRight, Wrench, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { LoanPassport, Exception, FieldReview } from '../types';
import { gemini } from "../ai";

interface ExceptionDashboardProps {
  passport: LoanPassport;
  setPassport: (updated: LoanPassport) => void;
  onAudit: (event: any) => void;
}

export const ExceptionDashboard: React.FC<ExceptionDashboardProps> = ({ passport, setPassport, onAudit }) => {
  const [healingId, setHealingId] = useState<string | null>(null);

  const runSelfHealing = async (exception: Exception) => {
    setHealingId(exception.exception_id);
    try {
      const prompt = `Reconcile this loan data exception: ${exception.message}. Current data: ${JSON.stringify(passport.required_fields)}. Propose a 'fixed' JSON state.`;

      // Using gemini-3-pro-preview for complex reasoning and data reconciliation tasks.
      const response = await gemini.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          systemInstruction: 'You are a Legal Reconciler. Suggest the correct value for a mismatched field based on precedent. Output JSON only: {"proposed_value": "string", "reasoning": "string"}',
          responseMimeType: "application/json"
        }
      });

      if (response.text) {
        const proposal = JSON.parse(response.text);
        const updated = { ...passport };
        const fieldToFix = exception.affected_fields[0];
        if (updated.required_fields[fieldToFix]) {
          updated.required_fields[fieldToFix].value = proposal.proposed_value;
          const exIdx = updated.exceptions.findIndex(e => e.exception_id === exception.exception_id);
          updated.exceptions[exIdx].status = 'resolved';
          setPassport(updated);
          onAudit({ action: "self_healing", passport_id: passport.passport_meta.passport_id, version: "v1.1", notes: `AI Auto-Reconciled ${fieldToFix}: ${proposal.reasoning}` });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHealingId(null);
    }
  };

  const openExceptions = passport.exceptions.filter(e => e.status === 'open');

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Exception Triage</h1>
        {passport.passport_meta.passport_id === 'TITAN-BREACH' && (
          <div className="flex items-center space-x-3 px-6 py-2 bg-red-500/20 border border-red-500/50 rounded-2xl animate-pulse">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <span className="text-[11px] font-black uppercase tracking-widest text-red-500">CRITICAL COVENANT BREACH</span>
          </div>
        )}
      </div>

      {passport.passport_meta.passport_id === 'TITAN-BREACH' && (
        <div className="glass-panel p-10 rounded-[40px] border-red-500/30 bg-red-500/[0.02] space-y-8 animate-in slide-in-from-top-4 duration-700">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Breached Covenant</p>
              <h2 className="text-4xl font-black text-white uppercase tracking-tighter">LEVERAGE RATIO</h2>
            </div>
            <div className="px-6 py-2 bg-red-500 text-black text-[10px] font-black uppercase tracking-widest rounded-xl">Action Required</div>
          </div>

          <div className="grid grid-cols-2 gap-10">
            <div className="p-8 bg-black/40 rounded-3xl border border-white/5 space-y-4">
              <p className="text-[10px] font-mono text-gray-400 uppercase">Current Value</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-6xl font-black text-red-500">5.28x</span>
              </div>
            </div>
            <div className="p-8 bg-white/5 rounded-3xl border border-white/10 space-y-4">
              <p className="text-[10px] font-mono text-gray-400 uppercase">LMA Limit</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-6xl font-black text-white">4.00x</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <ShieldAlert className="w-5 h-5 text-red-500" />
              <p className="text-[11px] text-gray-400 font-mono uppercase">System detected covenant breach during Q4 2024 automated test run.</p>
            </div>
            <button className="px-6 py-3 bg-red-500 text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:brightness-110 shadow-lg shadow-red-500/20">Initiate Remediation</button>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {openExceptions.map(ex => (
          <div key={ex.exception_id} className="glass-panel p-8 rounded-[32px] border-white/5 space-y-6">
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-red-500/10 text-red-500 rounded-xl"><ShieldAlert className="w-6 h-6" /></div>
                <div>
                  <p className="text-[10px] font-mono text-gray-500 uppercase">{ex.code}</p>
                  <h4 className="text-lg font-bold text-white">{ex.message}</h4>
                </div>
              </div>
              <button
                onClick={() => runSelfHealing(ex)}
                disabled={healingId === ex.exception_id}
                className="flex items-center space-x-3 px-6 py-3 bg-purple-500/10 border border-purple-500/30 rounded-xl text-[10px] font-black uppercase tracking-widest text-purple-400 hover:bg-purple-500/20 disabled:opacity-50"
              >
                {healingId === ex.exception_id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Auto-Reconcile</span>
              </button>
            </div>

            <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
              <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mb-2">Affected Fields</p>
              <div className="flex gap-2">
                {ex.affected_fields.map(f => (
                  <span key={f} className="px-3 py-1 bg-white/5 rounded-lg text-[10px] font-mono text-white">{f}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
        {openExceptions.length === 0 && (
          <div className="py-20 text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-[#39ff14] mx-auto opacity-20" />
            <p className="text-gray-600 font-mono text-xs uppercase tracking-widest">Queue Clear</p>
          </div>
        )}
      </div>
    </div>
  );
};
