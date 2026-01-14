
import React from 'react';
import { FileText, Download, ShieldCheck, Activity, Leaf, History, AlertTriangle, Lock, Eye, EyeOff, CheckCircle2, Terminal, Info, Globe, Shield, UserCheck } from 'lucide-react';
// Corrected import path for shared types
import { LoanPassport, AuditEvent, PassportVersion, FieldReview, UserRole } from '../types';

interface DDPackGeneratorProps {
  passport: LoanPassport;
  versionId: string;
  history: PassportVersion[];
  auditLog: AuditEvent[];
  currentRole: UserRole;
  onClose: () => void;
}

export const DDPackGenerator: React.FC<DDPackGeneratorProps> = ({ passport, versionId, history, auditLog, currentRole, onClose }) => {
  const selectedVersion = versionId === 'v1.0'
    ? { versionId: 'v1.0', fields: passport.required_fields, createdAt: passport.passport_meta.minted_at || new Date().toISOString() } as PassportVersion
    : (history.find(v => v.versionId === versionId) || { versionId, fields: passport.required_fields, createdAt: new Date().toISOString() } as PassportVersion);

  const fields = Object.entries(selectedVersion.fields) as [string, FieldReview][];
  const changes = selectedVersion.changes || [];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-white text-black p-0 sm:p-8 md:p-12 animate-in fade-in duration-700 font-sans print:m-0 print:p-0">
      {/* Top Controller: Hidden in Print */}
      <div className="max-w-5xl mx-auto mb-12 flex justify-between items-center bg-[#0a111f] p-6 rounded-[32px] border border-white/10 print:hidden text-white">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-[#39ff14]/10 rounded-xl flex items-center justify-center border border-[#39ff14]/30">
            <FileText className="w-5 h-5 text-[#39ff14]" />
          </div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-tighter">DD Pack Preview</h1>
            <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Version: {versionId} • Preparing for Institutional Distribution</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button onClick={onClose} className="px-6 py-3 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/5">Close</button>
          <button onClick={handlePrint} className="cta-primary px-8 py-3 rounded-xl flex items-center space-x-3 text-[10px] font-black uppercase tracking-widest">
            <Download className="w-4 h-4" />
            <span>Execute Print / PDF</span>
          </button>
        </div>
      </div>

      {/* --- PRINT TEMPLATE START --- */}
      <div id="print-content" className="max-w-4xl mx-auto space-y-16 print:max-w-none relative">
        {/* Watermark Overlay for Institutional Realism */}
        <div className="absolute inset-0 pointer-events-none z-0 flex items-center justify-center opacity-[0.03] overflow-hidden select-none print:opacity-[0.05]">
          <div className="text-[150px] font-black uppercase tracking-[0.5em] -rotate-45 whitespace-nowrap">
            LMA CERTIFIED COPY
          </div>
        </div>

        {/* Page 1 Header */}
        <div className="border-b-4 border-black pb-10 flex justify-between items-end">
          <div className="space-y-6">
            <div className="flex items-center space-x-3 text-gray-500 font-mono text-[11px] uppercase tracking-[0.3em]">
              <Terminal className="w-4 h-4" />
              <span>LMA HELIX // Institutional DD Pack</span>
            </div>
            <h2 className="text-6xl font-black uppercase tracking-tighter leading-none">
              Due Diligence <br />
              <span className="text-blue-600 block">{passport.required_fields.borrower.value || 'DEAL'}</span>
              Summary
            </h2>
            <div className="grid grid-cols-2 gap-x-12 gap-y-4 pt-4">
              <div className="space-y-1">
                <p className="text-[9px] font-bold text-gray-500 uppercase">Passport ID</p>
                <p className="text-sm font-black uppercase">{passport.passport_meta.passport_id}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[9px] font-bold text-gray-500 uppercase">Version Identity</p>
                <p className="text-sm font-black uppercase text-blue-600">{versionId}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[9px] font-bold text-gray-500 uppercase">Generated At</p>
                <p className="text-sm font-black uppercase">{new Date().toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[9px] font-bold text-gray-500 uppercase">Prepared By</p>
                <p className="text-sm font-black uppercase">{currentRole}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end space-y-4">
            <div className="w-32 h-32 border-[6px] border-black flex items-center justify-center font-black text-6xl">H</div>
            <div className="bg-black text-white px-4 py-1 text-[10px] font-black uppercase tracking-widest">CONFIDENTIAL</div>
          </div>
        </div>

        {/* Section 1: Terms Summary */}
        <section className="space-y-8">
          <div className="flex items-center space-x-4 border-l-[12px] border-black pl-6">
            <h3 className="text-2xl font-black uppercase tracking-tight">01. Key Terms Summary</h3>
          </div>
          <div className="grid grid-cols-2 gap-12">
            {fields.map(([k, f]) => (
              <div key={k} className="space-y-2 pb-6 border-b border-gray-100">
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{k.replace(/_/g, ' ')}</p>
                <p className="text-2xl font-black">{f.value || '---'}</p>
                <div className="flex items-center space-x-4 text-[9px] font-mono text-gray-500 uppercase">
                  <span>Clause Ref: {f.evidence.clauseRef}</span>
                  <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                  <span className={f.legal.status === 'ACCEPTED' ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                    Legal: {f.legal.status}
                  </span>
                  <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                  <span className={f.risk.status === 'VERIFIED' ? 'text-blue-600 font-bold' : 'text-red-600 font-bold'}>
                    Risk: {f.risk.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Verification Ledger (Institutional Requirement) */}
        <section className="space-y-8 break-before-page">
          <div className="flex items-center space-x-4 border-l-[12px] border-[#39ff14] pl-6">
            <h3 className="text-2xl font-black uppercase tracking-tight">02. Sign-off Ledger</h3>
          </div>
          <p className="text-sm text-gray-800 max-w-2xl font-serif italic">Institutional attestation of data extraction accuracy and risk verification.</p>
          <div className="border border-gray-300 rounded-3xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-100 border-b border-gray-300">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-black">Core Field</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-black">Legal Acceptance</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-black">Risk Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {fields.map(([k, f]) => (
                  <tr key={`verify-${k}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-[10px] font-black uppercase text-gray-900">{k.replace(/_/g, ' ')}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {f.legal.status === 'ACCEPTED' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> : <Shield className="w-3.5 h-3.5 text-gray-400" />}
                        <span className="text-[10px] font-mono uppercase font-bold text-gray-800">{f.legal.reviewerName || 'Awaiting'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {f.risk.status === 'VERIFIED' ? <UserCheck className="w-3.5 h-3.5 text-blue-600" /> : <Shield className="w-3.5 h-3.5 text-gray-400" />}
                        <span className="text-[10px] font-mono uppercase font-bold text-gray-800">{f.risk.reviewerName || 'Awaiting'}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: Delta Summary (Conditionally Rendered) */}
        {changes.length > 0 && (
          <section className="space-y-8 break-before-page">
            <div className="flex items-center space-x-4 border-l-[12px] border-blue-600 pl-6">
              <h3 className="text-2xl font-black uppercase tracking-tight">03. Amendment Deltas</h3>
            </div>
            <p className="text-sm text-gray-800 max-w-2xl font-serif italic">The following terms were modified in the jump from v1.0 to {versionId}.</p>
            <div className="space-y-4">
              {changes.map(change => (
                <div key={change.fieldKey} className="p-8 bg-gray-50 border border-gray-300 rounded-3xl space-y-6">
                  <div className="flex justify-between items-start">
                    <h4 className="text-xl font-black uppercase tracking-tight">{change.label}</h4>
                    <span className="px-3 py-1 bg-blue-600 text-white text-[9px] font-black uppercase">Modified</span>
                  </div>
                  <div className="grid grid-cols-11 gap-4 items-center">
                    <div className="col-span-5 space-y-1">
                      <p className="text-[9px] font-bold text-gray-500 uppercase">Before</p>
                      <p className="text-lg font-bold text-gray-400 line-through">{change.beforeValue}</p>
                    </div>
                    <div className="col-span-1 flex justify-center text-blue-600">→</div>
                    <div className="col-span-5 space-y-1">
                      <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest">After Amendment</p>
                      <p className="text-2xl font-black">{change.afterValue}</p>
                    </div>
                  </div>
                  {change.impact && (
                    <div className="pt-4 border-t border-gray-300">
                      <p className="text-[10px] font-bold uppercase mb-1">Impact Analysis</p>
                      <p className="text-xs text-gray-800 leading-relaxed font-serif">{change.impact.summaryText}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 4: Audit Traceability */}
        <section className="space-y-8 break-before-page">
          <div className="flex items-center space-x-4 border-l-[12px] border-gray-200 pl-6">
            <h3 className="text-2xl font-black uppercase tracking-tight">04. Verification Audit Trail</h3>
          </div>
          <div className="border border-gray-300 rounded-3xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-100 border-b border-gray-300">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-black">Timestamp</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-black">Actor</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-black">Action</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-black">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {auditLog.slice(0, 15).map(event => (
                  <tr key={event.event_id}>
                    <td className="px-6 py-4 text-[9px] font-mono font-bold whitespace-nowrap text-gray-900">{new Date(event.timestamp).toLocaleString()}</td>
                    <td className="px-6 py-4 text-[10px] font-black uppercase text-gray-900">{event.actor}</td>
                    <td className="px-6 py-4 text-[9px] font-mono text-blue-600 uppercase font-black">{event.action}</td>
                    <td className="px-6 py-4 text-[10px] font-bold text-gray-700">{event.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 5: Evidence Appendix */}
        <section className="space-y-8 break-before-page">
          <div className="flex items-center space-x-4 border-l-[12px] border-gray-200 pl-6">
            <h3 className="text-2xl font-black uppercase tracking-tight">05. Evidence Appendix</h3>
          </div>
          <div className="space-y-6">
            {fields.map(([k, f]) => (
              <div key={`app-${k}`} className="space-y-3 break-inside-avoid">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                  <p className="text-[10px] font-black uppercase tracking-widest">{k.replace(/_/g, ' ')}</p>
                  <span className="text-[9px] font-mono text-gray-500 font-bold uppercase">Clause {f.evidence.clauseRef} • {f.evidence.docId}</span>
                </div>
                <div className="p-6 bg-gray-50 rounded-2xl italic font-serif text-sm text-gray-900 leading-relaxed border-l-4 border-gray-300">
                  "{f.evidence.anchorQuote || "Provenance quote loading..."}"
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <div className="pt-20 border-t border-gray-100 text-center space-y-6">
          <div className="flex items-center justify-center space-x-10 text-[9px] font-mono text-gray-400 uppercase tracking-widest">
            <div className="flex items-center space-x-2"><Globe className="w-3.5 h-3.5" /><span>Helix Institutional Infrastructure</span></div>
            <div className="flex items-center space-x-2"><ShieldCheck className="w-3.5 h-3.5" /><span>Hash: {passport.passport_meta.source_document.sha256_hash.substring(0, 16)}...</span></div>
            <div className="flex items-center space-x-2"><Lock className="w-3.5 h-3.5" /><span>AES-256 Encrypted Source</span></div>
          </div>
          <p className="text-[8px] font-serif italic text-gray-500 max-w-xl mx-auto leading-relaxed">
            Disclaimer: This Digital Due Diligence Pack is a derivative operational representation of the executed legal agreement. In the event of discrepancy, the original executed facility agreement and its amendments prevail.
          </p>
        </div>

      </div>
      {/* --- PRINT TEMPLATE END --- */}
    </div>
  );
};
