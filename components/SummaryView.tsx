
import React, { useState, useMemo } from 'react';
import { LoanPassport, AuditEvent, FieldReview, PassportVersion } from '../types';
import { Sparkles, Loader2, Database, ArrowRightLeft, CheckCircle2, History, GitCompare, ChevronRight, User, Clock, FileText, ShieldCheck } from 'lucide-react';
import { gemini } from "../ai";

interface SummaryViewProps {
  passport: LoanPassport;
  auditLog: AuditEvent[];
  activeVersionId: string | null;
  onVersionSelect: (versionId: string) => void;
}

const VersionHistoryPanel: React.FC<{ history: PassportVersion[], currentId: string, onSelect: (id: string) => void }> = ({ history, currentId, onSelect }) => {
  if (!history || history.length === 0) return null;

  return (
    <div className="glass-panel p-10 rounded-[40px] space-y-8">
      <h3 className="text-xl font-bold uppercase tracking-widest flex items-center space-x-3">
        <History className="w-5 h-5 text-blue-500" />
        <span>Version Provenance</span>
      </h3>
      
      <div className="space-y-6">
        {history.slice().reverse().map((version, idx) => (
          <div 
            key={version.versionId} 
            onClick={() => onSelect(version.versionId)}
            className={`flex space-x-6 relative group cursor-pointer p-4 rounded-2xl transition-all ${currentId === version.versionId ? 'bg-white/10' : 'hover:bg-white/5'}`}
          >
            <div className="flex flex-col items-center">
               <div className={`w-4 h-4 rounded-full border-2 ${version.status === 'MINTED' ? 'bg-[#39ff14] border-[#39ff14]' : 'bg-transparent border-amber-500'} z-10`}></div>
               {idx !== history.length - 1 && <div className="w-0.5 h-full bg-white/10 absolute top-4 left-2"></div>}
            </div>
            <div className="flex-1 pb-2 space-y-2">
               <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <p className="text-sm font-black text-white uppercase tracking-tight">Passport {version.versionId}</p>
                    <p className="text-[9px] font-mono text-gray-500 uppercase">{new Date(version.createdAt).toLocaleString()}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${version.status === 'MINTED' ? 'border-[#39ff14]/30 text-[#39ff14]' : 'border-amber-500/30 text-amber-500'}`}>
                    {version.status}
                  </span>
               </div>
               {version.changes && (
                 <div className="flex items-center space-x-2 text-[9px] font-mono text-cyan-400 uppercase">
                    <GitCompare className="w-3 h-3" />
                    <span>Amended Term: {version.changes[0].label}</span>
                 </div>
               )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SummaryView: React.FC<SummaryViewProps> = ({ passport, auditLog, activeVersionId, onVersionSelect }) => {
  const [isMapping, setIsMapping] = useState(false);
  const [mappingResult, setMappingResult] = useState<{ mappings: Array<{ source: string; target: string; transform: string }>; validation_rules: string[] } | null>(null);

  const displayVersionId = activeVersionId || passport.passport_meta.version;
  const history = passport.passport_meta.history || [];
  
  const displayFields = displayVersionId === passport.passport_meta.version 
    ? passport.required_fields 
    : (history.find(v => v.versionId === displayVersionId)?.fields || passport.required_fields);

  const latestUpdate = useMemo(() => {
    return auditLog[0] || { timestamp: new Date().toISOString(), actor: 'System' };
  }, [auditLog]);

  const runIntegrationMapper = async () => {
    setIsMapping(true);
    try {
      const fields = Object.keys(passport.required_fields);
      const response = await gemini.generateContent({
        model: "gemini-3-pro-preview",
        contents: `Map these fields to a standard loan servicing system (like LoanIQ): ${JSON.stringify(fields)}`,
        config: {
          systemInstruction: 'You are a System Integration Specialist. Map Helix passport fields to Target Servicing System. Output JSON only. Format: {"mappings": [{"source": "string", "target": "string", "transform": "string"}], "validation_rules": ["string"]}',
          responseMimeType: "application/json"
        },
      });
      if (response.text) {
        setMappingResult(JSON.parse(response.text));
      }
    } catch (err) {
      console.error("Mapping failed", err);
    } finally {
      setIsMapping(false);
    }
  };

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'Compliant': return 'text-[#39ff14]';
      case 'Watch': return 'text-yellow-500';
      case 'Breach': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8">
           <div id="passport-summary" className="glass-panel p-16 rounded-[60px] space-y-12 print:border-none print:shadow-none print:p-0 print:bg-white print:text-black">
              
              {/* Institutional Header */}
              <div className="flex justify-between items-start border-b border-white/10 pb-12 print:border-black/10">
                <div className="space-y-6">
                    <div className="flex items-center space-x-3 text-[#39ff14]">
                       <ShieldCheck className="w-6 h-6" />
                       <span className="text-[11px] font-mono font-black uppercase tracking-[0.4em]">_ DIGITAL TWIN SEALTIGHT</span>
                    </div>
                    <h1 className="text-6xl font-black uppercase tracking-tighter leading-[0.9]">Digital Loan <br/> Passport</h1>
                    
                    <div className="flex flex-wrap items-center gap-10 pt-4">
                      <div className="space-y-1">
                        <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Passport ID</p>
                        <p className="text-xl font-black text-white">{passport.passport_meta.passport_id}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Active Version</p>
                        <p className="text-xl font-black text-[#39ff14]">{displayVersionId}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Issuance Status</p>
                        <p className="text-xl font-black text-white uppercase">{passport.passport_meta.status}</p>
                      </div>
                    </div>
                </div>
                <div className="w-32 h-32 bg-[#39ff14]/10 border-[6px] border-[#39ff14] flex items-center justify-center font-black text-[#39ff14] text-5xl rounded-2xl rotate-[-2deg]">H</div>
              </div>

              {/* Core Terms: Agreement Artifacts */}
              <div className="space-y-10">
                <div className="flex items-center justify-between border-l-4 border-[#39ff14] pl-6">
                  <h3 className="text-2xl font-black uppercase tracking-tight">Agreement Artifacts</h3>
                  <div className="flex items-center space-x-2 text-[9px] font-mono text-gray-600 uppercase tracking-widest">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Clause-Linked Provenance</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-12">
                    {(Object.entries(displayFields) as [string, FieldReview][]).map(([k, f]) => (
                      <div key={k} className="space-y-3 pb-6 border-b border-white/5">
                        <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-black">{k.replace(/_/g, ' ')}</p>
                        <p className="text-3xl font-black text-white tracking-tight leading-none">{f.value || '---'}</p>
                        <div className="flex items-center space-x-3 pt-1">
                          <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-tighter bg-cyan-400/10 px-1.5 py-0.5 rounded">Clause {f.evidence.clauseRef}</span>
                          <span className="text-[9px] font-mono text-gray-600 uppercase">Artifact: {f.evidence.docId}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Compliance Node: Covenants & ESG */}
              <div className="space-y-10">
                <div className="flex items-center space-x-3 border-l-4 border-blue-500 pl-6">
                  <h3 className="text-2xl font-black uppercase tracking-tight">Compliance Node</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white/5 border border-white/10 rounded-[32px] p-8 flex flex-col justify-between space-y-4">
                    <div className="flex justify-between items-start">
                       <p className="text-[10px] font-mono text-gray-500 uppercase font-black">Covenant Performance</p>
                       <span className={`text-[10px] font-black uppercase tracking-widest border px-2 py-0.5 rounded ${getStatusColor(passport.covenants[0]?.status_latest || 'N/A').replace('text', 'border').replace('500', '500/30')} ${getStatusColor(passport.covenants[0]?.status_latest || 'N/A')}`}>
                         {(passport.covenants[0]?.status_latest || 'DORMANT')}
                       </span>
                    </div>
                    <div>
                       <p className="text-4xl font-black text-white tracking-tighter">
                         {passport.covenants[0] ? `${passport.covenants[0].history[0]?.computed_value || '---'}x` : '0.00x'}
                       </p>
                       <p className="text-[9px] font-mono text-gray-600 uppercase mt-1">LATEST LEVERAGE TEST • 2025-Q1</p>
                    </div>
                  </div>

                  <div className="bg-[#39ff14]/5 border border-[#39ff14]/20 rounded-[32px] p-8 flex flex-col justify-between space-y-4">
                    <div className="flex justify-between items-start">
                       <p className="text-[10px] font-mono text-[#39ff14] uppercase font-black">ESG Pricing Adjusted</p>
                       {passport.esg_sll.detected ? (
                         <span className="bg-[#39ff14] text-black text-[9px] font-black px-2 py-0.5 rounded">SLL ACTIVE</span>
                       ) : (
                         <span className="text-gray-600 text-[9px] font-black px-2 py-0.5 border border-white/10 rounded">PENDING EVIDENCE</span>
                       )}
                    </div>
                    <div>
                       <p className="text-4xl font-black text-[#39ff14] tracking-tighter">
                         {passport.esg_sll.detected ? `${passport.esg_sll.pricing_adjustment.margin_step_bps} bps` : '0.00 bps'}
                       </p>
                       <p className="text-[9px] font-mono text-gray-600 uppercase mt-1">Sustainability Linked Margin Step</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Platform Metadata Footnote */}
              <div className="pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-end gap-6">
                <div className="space-y-4 max-w-lg">
                  <div className="flex items-center space-x-6 text-[10px] font-mono text-gray-600 uppercase tracking-widest">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Last Modified: <span className="text-gray-400">{new Date(latestUpdate.timestamp).toLocaleString()}</span></span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <User className="w-3.5 h-3.5" />
                      <span>By: <span className="text-gray-400">{latestUpdate.actor}</span></span>
                    </div>
                  </div>
                  <p className="text-[9px] font-mono text-gray-500 leading-relaxed italic">
                    Governance Disclaimer: {passport.passport_meta.disclaimer} Source hash: <span className="text-gray-400 uppercase">{passport.passport_meta.source_document.sha256_hash.substring(0, 24)}...</span>
                  </p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-black text-gray-700 uppercase tracking-[0.4em]">HELIX_SYSTEM_CORE_V3.5</p>
                </div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 space-y-10">
           <VersionHistoryPanel 
            history={history} 
            currentId={displayVersionId} 
            onSelect={onVersionSelect} 
           />
           
           <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex justify-between items-center px-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500">System Integration</h3>
                <button 
                  onClick={runIntegrationMapper}
                  disabled={isMapping}
                  className="flex items-center space-x-2 text-[10px] font-black uppercase text-[#39ff14] hover:underline disabled:opacity-50"
                >
                  {isMapping ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRightLeft className="w-4 h-4" />}
                  <span>Map Integration Schema</span>
                </button>
              </div>

              {mappingResult && (
                <div className="glass-panel p-8 rounded-[32px] border-[#39ff14]/20 space-y-6 animate-in zoom-in-95 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <p className="text-[10px] font-mono text-[#39ff14] uppercase font-black">Target Map Generated</p>
                    <div className="px-2 py-0.5 rounded-full bg-[#39ff14]/10 text-[#39ff14] text-[8px] font-black uppercase tracking-widest">Mapping: Standard LMA</div>
                  </div>
                  <div className="space-y-2">
                    {mappingResult.mappings.map((m, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 group hover:border-[#39ff14]/30 transition-all">
                        <span className="text-[9px] font-mono text-gray-400 uppercase">{m.source}</span>
                        <ChevronRight className="w-3 h-3 text-gray-700 group-hover:text-[#39ff14]" />
                        <span className="text-[9px] font-mono text-white uppercase font-bold">{m.target}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};
