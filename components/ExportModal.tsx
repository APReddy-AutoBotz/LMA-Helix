
import React, { useState } from 'react';
import { X, FileText, FileJson, Table, Download, ShieldCheck, Info, CheckCircle2, ChevronRight, AlertTriangle } from 'lucide-react';
// Corrected import path for shared types
import { LoanPassport, PassportVersion, UserRole } from '../types';

interface ExportModalProps {
  passport: LoanPassport;
  currentRole: UserRole;
  onClose: () => void;
  onPrint: (versionId: string) => void;
  onDownloadJson: (versionId: string) => void;
  onDownloadCsv: (versionId: string) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ passport, currentRole, onClose, onPrint, onDownloadJson, onDownloadCsv }) => {
  const [selectedVersion, setSelectedVersion] = useState<string>(passport.passport_meta.version);
  const isOffline = !navigator.onLine;

  const versions = [
    { id: 'v1.0', label: 'v1.0 (Base Facility)', status: 'MINTED' },
    ...(passport.passport_meta.history || [])
      .filter(v => v.versionId !== 'v1.0')
      .map(v => ({ id: v.versionId, label: `${v.versionId} (Amended)`, status: v.status }))
  ].filter((v, i, a) => a.findIndex(t => t.id === v.id) === i); // Dedupe

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[300] flex items-center justify-center p-6">
      <div className="max-w-2xl w-full glass-panel border-[#39ff14]/30 rounded-[40px] p-10 space-y-8 animate-in zoom-in-95 relative overflow-hidden">
        {/* Background Glow - Added pointer-events-none to prevent blocking clicks */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#39ff14]/5 rounded-full blur-[80px] pointer-events-none"></div>

        <div className="flex justify-between items-start relative z-10">
          <div className="space-y-1">
            <h2 className="text-3xl font-black uppercase tracking-tighter">Export Asset Node</h2>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
              Deal: <span className="text-white">{passport.passport_meta.passport_id}</span> • {passport.tenant_id}
            </p>
          </div>
          {/* Increased Z-Index and ensured pointer-events are clean */}
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }} 
            className="p-2 hover:bg-white/10 rounded-full transition-all active:scale-90 relative z-20 cursor-pointer"
            aria-label="Close Export Modal"
          >
            <X className="w-6 h-6 text-gray-400 hover:text-white" />
          </button>
        </div>

        {isOffline && (
          <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl flex items-center space-x-3 text-amber-500 relative z-10">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-[10px] font-mono font-black uppercase tracking-widest">OFFLINE • Exporting from local cache</span>
          </div>
        )}

        <div className="space-y-6 relative z-10">
          <div className="space-y-3">
            <label className="text-[10px] font-mono font-black text-gray-500 uppercase tracking-widest">Select Passport Version</label>
            <div className="grid grid-cols-1 gap-2">
              {versions.map(v => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVersion(v.id)}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    selectedVersion === v.id 
                      ? 'bg-[#39ff14]/10 border-[#39ff14] text-[#39ff14]' 
                      : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <ShieldCheck className={`w-4 h-4 ${selectedVersion === v.id ? 'text-[#39ff14]' : 'text-gray-700'}`} />
                    <span className="text-xs font-bold uppercase tracking-tight">{v.label}</span>
                  </div>
                  <span className={`text-[8px] font-mono font-black px-2 py-0.5 rounded border ${
                    v.status === 'MINTED' ? 'border-[#39ff14]/30 text-[#39ff14]' : 'border-amber-500/30 text-amber-500'
                  }`}>
                    {v.status}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <label className="text-[10px] font-mono font-black text-gray-500 uppercase tracking-widest">Derived Formats</label>
              <button 
                onClick={() => onDownloadJson(selectedVersion)}
                className="w-full flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <FileJson className="w-5 h-5 text-blue-400" />
                  <div className="text-left">
                    <p className="text-xs font-black text-white uppercase tracking-tight">Digital Twin (JSON)</p>
                    <p className="text-[9px] font-mono text-gray-500 uppercase">Full Data Integrity Map</p>
                  </div>
                </div>
                <Download className="w-4 h-4 text-gray-700 group-hover:text-white transition-colors" />
              </button>
              
              <button 
                onClick={() => onDownloadCsv(selectedVersion)}
                className="w-full flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <Table className="w-5 h-5 text-purple-400" />
                  <div className="text-left">
                    <p className="text-xs font-black text-white uppercase tracking-tight">Audit Log (CSV)</p>
                    <p className="text-[9px] font-mono text-gray-500 uppercase">Append-only Traceability</p>
                  </div>
                </div>
                <Download className="w-4 h-4 text-gray-700 group-hover:text-white transition-colors" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-mono font-black text-gray-500 uppercase tracking-widest">Institutional Pack</label>
              <button 
                onClick={() => onPrint(selectedVersion)}
                className="w-full h-[124px] flex flex-col items-center justify-center space-y-4 bg-[#39ff14] text-black rounded-[28px] hover:brightness-110 transition-all shadow-[0_15px_30px_-10px_rgba(57,255,20,0.4)] active:scale-95 border-none"
              >
                <FileText className="w-8 h-8" />
                <div className="text-center">
                  <p className="text-[11px] font-black uppercase tracking-[0.2em]">Generate DD Pack</p>
                  <p className="text-[8px] font-mono font-bold opacity-60 uppercase">Print / Save as PDF</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex items-center space-x-3 text-gray-600 relative z-10">
          <Info className="w-4 h-4" />
          <p className="text-[9px] font-serif italic leading-relaxed">
            "Legal source remains the executed agreement; this pack is a derived operational representation."
          </p>
        </div>
      </div>
    </div>
  );
};
