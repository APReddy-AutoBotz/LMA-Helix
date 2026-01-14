
import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Upload, Loader2, FileText, Sparkles, Pencil, ShieldCheck, AlertCircle,
  Check, X, Eye, ShieldAlert, BadgeCheck, Zap, Lock, Info, ExternalLink,
  MessageSquare, History, CheckCircle2, ChevronRight, GitCompare, ArrowRight, Target, UserCheck, MapPin, ScanLine, Flag, Hash, BrainCircuit
} from 'lucide-react';
import { LoanPassport, FieldReview, ReviewerState, UserRole, WorkflowStage, ConfidenceLevel, DeltaChange, PassportVersion } from '../types';
import { PDFViewer } from './PDFViewer';
import { StatusSpine } from './StatusSpine';
import { Banner } from './Banner';
import { DiffViewer } from './DiffViewer';
import { gemini } from '../ai';

interface MintViewProps {
  passport: LoanPassport;
  setPassport: (updated: LoanPassport) => void;
  onAudit: (event: any) => void;
  onMintSuccess: () => void;
  onAddException: (ex: any) => void;
  currentRole: UserRole;
  onNavigate: (step: string) => void;
  onFileIngest?: (file: File) => void;
  activeScenario: string;
  onScenarioChange: (scenario: string) => void;
}

const ReasoningStrip: React.FC<{ message: string; visible: boolean; onClose: () => void }> = ({ message, visible, onClose }) => (
  <div className={`fixed bottom-24 right-8 z-[500] transition-all duration-500 ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'}`}>
    <div className="bg-[#0a111f] border border-[#39ff14]/30 p-6 rounded-[32px] w-80 shadow-2xl relative">
      <div className="flex items-center space-x-3 text-[#39ff14] mb-3">
        <BrainCircuit className="w-5 h-5" />
        <span className="text-[10px] font-black uppercase tracking-widest">AI Extraction Logic</span>
      </div>
      <p className="text-xs text-white leading-relaxed font-serif italic">"{message}"</p>
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X className="w-4 h-4" /></button>
    </div>
  </div>
);

const AuditToast: React.FC<{ message: string; submessage?: string; visible: boolean }> = ({ message, submessage, visible }) => (
  <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[1000] transition-all duration-500 pointer-events-none ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
    <div className="bg-[#39ff14] text-black px-8 py-4 rounded-2xl flex items-center space-x-4 shadow-[0_20px_50px_rgba(57,255,20,0.4)] border border-black/20">
      <div className="bg-black/10 p-2 rounded-full"><ShieldCheck className="w-6 h-6" /></div>
      <div className="flex flex-col">
        <span className="text-xs font-black uppercase tracking-[0.1em]">{message}</span>
        {submessage && <span className="text-[8px] font-mono uppercase opacity-70 font-bold tracking-widest">{submessage}</span>}
      </div>
    </div>
  </div>
);

const ReasonModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
  title: string;
}> = ({ isOpen, onClose, onSubmit, title }) => {
  const [reason, setReason] = useState("");
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[600] p-6 backdrop-blur-xl">
      <div className="max-w-md w-full glass-panel p-8 rounded-[32px] border-white/10 space-y-6">
        <h3 className="text-xl font-black uppercase tracking-tight">{title}</h3>
        <p className="text-[10px] font-mono text-gray-500 uppercase font-bold text-amber-500">Institutional accountability requires a clear audit reason.</p>
        <textarea
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Describe issue or reason for override..."
          className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-xs text-white outline-none focus:border-[#39ff14] min-h-[120px]"
        />
        <div className="flex space-x-3">
          <button onClick={onClose} className="flex-1 py-3 bg-white/5 rounded-xl text-[10px] font-black uppercase">Cancel</button>
          <button
            disabled={reason.length < 5}
            onClick={() => { onSubmit(reason); setReason(""); }}
            className="flex-1 py-3 bg-[#39ff14] text-black rounded-xl text-[10px] font-black uppercase disabled:opacity-30"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export const MintView: React.FC<MintViewProps> = ({
  passport, setPassport, onAudit, onMintSuccess, onAddException,
  currentRole, onNavigate, onFileIngest, activeScenario, onScenarioChange
}) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'analysis' | 'minting' | 'delta_computed' | 'extracting'>('idle');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [focusedPage, setFocusedPage] = useState<number | null>(1);
  const [focusedRects, setFocusedRects] = useState<any[]>([]);
  const [focusedDoc, setFocusedDoc] = useState<string>('FACILITY-001.pdf');
  const [reasonTarget, setReasonTarget] = useState<{ field: string; type: 'LEGAL' | 'RISK'; action: ReviewerState } | null>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [stagedAmendment, setStagedAmendment] = useState<DeltaChange[] | null>(null);
  const [toast, setToast] = useState<{ message: string; submessage?: string; visible: boolean }>({ message: "", visible: false });
  const [aiReasoning, setAiReasoning] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const stage = passport.passport_meta.stage || 'draft';
  const isAmendmentMode = stage === 'amendment_review';
  const hasFileData = !!passport.passport_meta.source_document.file_data;

  // Role-Based Permissions
  const canPerformLegal = currentRole === 'Legal Reviewer' || currentRole === 'Operations Analyst';
  const canPerformRisk = currentRole === 'Risk Officer' || currentRole === 'Operations Analyst';

  useEffect(() => {
    if (isAmendmentMode && status === 'idle') handleAmendmentPreload();
  }, [isAmendmentMode]);

  const showToast = (msg: string, sub?: string) => {
    setToast({ message: msg, submessage: sub, visible: true });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 4000);
  };

  const runSmartExtract = async () => {
    setStatus('extracting');
    try {
      const response = await gemini.generateContent({
        model: "gemini-3-pro-preview",
        contents: `Analyze the facility agreement terms. Borrower: HELIOS ENERGY. Principal: $500M. Confirm if any subtle margin ratchets exist.`,
        config: {
          systemInstruction: 'You are an Institutional Loan Auditor. Verify core terms against a facility agreement. Provide a reasoning quote. Output JSON only: {"reasoning": "string", "confidence": "HIGH" | "MED" | "LOW"}',
          responseMimeType: "application/json"
        },
      });
      if (response.text) {
        const data = JSON.parse(response.text);
        setAiReasoning(data.reasoning);
        showToast("Smart Extraction Verified", "AI Cross-check complete via Gemini 3 Pro");
      }
    } catch (err) {
      console.error("Smart extract failed", err);
    } finally {
      setStatus('idle');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && onFileIngest) {
      onFileIngest(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0] && onFileIngest) {
      onFileIngest(e.dataTransfer.files[0]);
    }
  };

  const handlePinEvidence = (fieldKey: string, rect: any) => {
    const updated = JSON.parse(JSON.stringify(passport));
    updated.required_fields[fieldKey].evidence.rects = [rect];
    setPassport(updated);
    setFocusedRects([rect]);
    showToast(`Evidence Pinned for ${fieldKey.replace(/_/g, ' ')}`);
    onAudit({ action: 'PIN_EVIDENCE', fieldKey, notes: `Manual coordinate pin at p${rect.page}:${rect.x},${rect.y}` });
  };

  const trustGate = useMemo(() => {
    const fields = Object.values(passport.required_fields) as FieldReview[];
    const totalCount = fields.length;
    const legalAccepted = fields.filter(f => f.legal.status === 'ACCEPTED').length;
    const riskVerified = fields.filter(f => f.risk.status === 'VERIFIED').length;
    const blockers: string[] = [];

    (Object.entries(passport.required_fields) as [string, FieldReview][]).forEach(([key, field]) => {
      const label = key.replace(/_/g, ' ');
      if (field.legal.status === 'FLAGGED') blockers.push(`${label}: Flagged by Legal`);
      else if (field.legal.status !== 'ACCEPTED') blockers.push(`${label}: Awaiting Legal`);

      if (field.risk.status === 'FLAGGED') blockers.push(`${label}: Flagged by Risk`);
      else if (field.risk.status !== 'VERIFIED') blockers.push(`${label}: Awaiting Risk`);
    });

    return {
      totalCount,
      acceptedCount: legalAccepted,
      verifiedCount: riskVerified,
      blockers,
      canMint: legalAccepted === totalCount && riskVerified === totalCount
    };
  }, [passport.required_fields]);

  const handleAmendmentPreload = () => {
    setStatus('loading');
    setTimeout(() => {
      const delta: DeltaChange[] = [{
        fieldKey: 'interest_margin',
        label: 'Interest Margin',
        clauseRef: '8.1',
        beforeValue: '2.50%',
        afterValue: '3.00%',
        changeType: 'MODIFIED',
        requiresReapproval: true,
        impact: {
          type: 'COST',
          summaryText: 'Increased margin results in higher debt servicing costs.',
          assumptionsText: 'Based on $500M fully drawn facility.',
          calculationText: 'Incremental Interest Expense: +$2.5M / year'
        }
      }];
      setStagedAmendment(delta);
      setStatus('delta_computed');
      onAudit({ action: 'DELTA_COMPUTED', notes: 'Amendment delta identified: Margin Step-up' });
    }, 1200);
  };

  const handleApplyAmendment = () => {
    if (!stagedAmendment) return;
    const v1Snapshot: PassportVersion = {
      versionId: 'v1.0',
      status: 'MINTED',
      createdAt: new Date().toISOString(),
      createdBy: 'System',
      sourceDocs: { facilityDocId: 'FACILITY-001.pdf' },
      fields: JSON.parse(JSON.stringify(passport.required_fields))
    };
    const updatedFields = JSON.parse(JSON.stringify(passport.required_fields)) as Record<string, FieldReview>;
    stagedAmendment.forEach(change => {
      const field = updatedFields[change.fieldKey];
      field.value = change.afterValue;
      field.evidence.clauseRef = change.clauseRef;
      field.evidence.docId = 'AMENDMENT-001.pdf';
      field.evidence.page = 2;
      field.legal.status = 'PENDING';
      field.risk.status = 'PENDING';
    });
    const v2Draft: PassportVersion = {
      versionId: 'v2.0',
      status: 'DRAFT',
      createdAt: new Date().toISOString(),
      createdBy: currentRole,
      sourceDocs: { facilityDocId: 'FACILITY-001.pdf', amendmentDocId: 'AMENDMENT-001.pdf' },
      fields: updatedFields,
      changes: stagedAmendment
    };
    const updatedPassport = { ...passport, required_fields: updatedFields, passport_meta: { ...passport.passport_meta, version: 'v2.0', status: 'draft' as const, stage: 'legal_review' as WorkflowStage, history: [...(passport.passport_meta.history || []), v1Snapshot, v2Draft] } };
    setPassport(updatedPassport);
    onAudit({ action: 'AMENDMENT_APPLIED', notes: 'Created Draft v2.0 based on Amendment No. 1 (Margin Shift)' });
    setStatus('analysis');
  };

  const handleStatusChange = (fieldKey: string, type: 'LEGAL' | 'RISK', action: ReviewerState, reason?: string) => {
    if (type === 'LEGAL' && !canPerformLegal) return;
    if (type === 'RISK' && !canPerformRisk) return;

    const updated = JSON.parse(JSON.stringify(passport));
    const field = updated.required_fields[fieldKey];
    const timestamp = new Date().toISOString();

    if (type === 'LEGAL') {
      field.legal = { status: action, reviewerName: currentRole, reviewedAt: timestamp, note: reason };
    } else {
      field.risk = { status: action, reviewerName: currentRole, reviewedAt: timestamp, note: reason };
    }

    setPassport(updated);

    const auditNotes = action === 'FLAGGED'
      ? `Institutional Flag raised by ${currentRole}: ${fieldKey.replace(/_/g, ' ')}. Reason: ${reason}`
      : type === 'LEGAL'
        ? `Legal Record synchronized: ${fieldKey.replace(/_/g, ' ')} accepted by ${currentRole}.`
        : `Risk Control verified: ${fieldKey.replace(/_/g, ' ')} validated against source by ${currentRole}.`;

    onAudit({
      action: `${type}_${action}`,
      fieldKey,
      notes: reason ? `${auditNotes} Notes: ${reason}` : auditNotes
    });

    const displayAction = action === 'FLAGGED' ? 'Remediation Flag Raised' : type === 'LEGAL' ? 'Legal Record Synchronized' : 'Risk Control Verified';
    showToast(displayAction);
  };

  const handleEditSubmit = (fieldKey: string, reason: string) => {
    const updated = JSON.parse(JSON.stringify(passport));
    const field = updated.required_fields[fieldKey];
    const oldValue = field.value;
    field.value = editValue;
    field.legal.status = 'PENDING';
    field.risk.status = 'PENDING';
    setPassport(updated);
    onAudit({ action: 'EDIT_VALUE', fieldKey, oldValue, newValue: editValue, reason });
    setEditingField(null);
    showToast(`Manual Override Complete`);
  };

  const handleMint = () => {
    if (!trustGate.canMint) return;

    setStatus('minting');

    setTimeout(() => {
      const updated = JSON.parse(JSON.stringify(passport));
      const vId = updated.passport_meta.version;
      const mintedAt = new Date().toISOString();
      const mockHash = "hx_" + Math.random().toString(16).substring(2, 10) + mintedAt.substring(0, 10).replace(/-/g, "");

      // Create Version Snapshot
      const finalVersion: PassportVersion = {
        versionId: vId,
        status: 'MINTED',
        createdAt: mintedAt,
        createdBy: currentRole,
        sourceDocs: { facilityDocId: 'FACILITY-001.pdf' },
        fields: JSON.parse(JSON.stringify(updated.required_fields))
      };

      updated.passport_meta.status = 'minted';
      updated.passport_meta.minted_at = mintedAt;
      updated.passport_meta.stage = 'minted';
      // Append version if it's new, otherwise update status in history
      const existingIdx = updated.passport_meta.history.findIndex((h: any) => h.versionId === vId);
      if (existingIdx >= 0) {
        updated.passport_meta.history[existingIdx].status = 'MINTED';
      } else {
        updated.passport_meta.history.push(finalVersion);
      }

      setPassport(updated);
      onAudit({
        action: 'PASSPORT_MINTED',
        notes: `Passport ${updated.passport_meta.passport_id} Version ${vId} successfully sealed. BlockHash: ${mockHash}`,
        version: vId
      });

      showToast(`PASSPORT MINTED: ${vId}`, `ID: ${updated.passport_meta.passport_id} | Sealed at ${new Date(mintedAt).toLocaleTimeString()}`);

      setTimeout(() => {
        setStatus('idle');
        onMintSuccess();
      }, 1000);
    }, 2000); // Simulate network and crypto sealing
  };

  const renderBadge = (field: FieldReview) => {
    const isRiskVerified = field.risk.status === 'VERIFIED';
    const isFlagged = field.legal.status === 'FLAGGED' || field.risk.status === 'FLAGGED';

    if (isFlagged) {
      return <div className="px-1.5 py-0.5 rounded text-[7px] font-black border uppercase tracking-widest text-red-500 border-red-500/30 bg-red-500/10 flex items-center space-x-1"><Flag className="w-2 h-2" /><span>FLAGGED</span></div>;
    }

    if (isRiskVerified) {
      return <div className="px-1.5 py-0.5 rounded text-[7px] font-black border uppercase tracking-widest text-blue-400 border-blue-400/30 bg-blue-400/10 flex items-center space-x-1"><BadgeCheck className="w-2 h-2" /><span>VERIFIED</span></div>;
    }

    const c = field.confidenceLevel;
    const style = c === 'HIGH' ? 'text-[#39ff14] border-[#39ff14]/30 bg-[#39ff14]/10' : c === 'MED' ? 'text-amber-500 border-amber-500/30 bg-amber-500/10' : 'text-red-500 border-red-500/30 bg-red-500/10';

    return <div className={`px-1.5 py-0.5 rounded text-[7px] font-black border uppercase tracking-widest ${style}`}>{c}</div>;
  };

  if (status === 'delta_computed' && stagedAmendment) {
    return (<DiffViewer original={passport} proposal={null} delta={stagedAmendment} onAccept={handleApplyAmendment} onCancel={() => window.location.reload()} />);
  }

  if (status === 'loading') return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-8">
      <Loader2 className="w-16 h-16 text-[#39ff14] animate-spin" />
      <div className="text-center space-y-2">
        <p className="text-xl font-black uppercase tracking-tighter animate-pulse text-white">Delta Analysis...</p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col space-y-4 animate-in fade-in duration-700 pb-8">
      <AuditToast {...toast} />
      {aiReasoning && <ReasoningStrip message={aiReasoning} visible={!!aiReasoning} onClose={() => setAiReasoning(null)} />}

      {isAmendmentMode && (
        <div className="bg-[#39ff14]/10 border border-[#39ff14]/30 px-6 py-3 rounded-2xl flex items-center justify-between animate-in slide-in-from-top-4">
          <div className="flex items-center space-x-3">
            <GitCompare className="w-4 h-4 text-[#39ff14]" />
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#39ff14]">Amendment Review Mode: v1.0 → v2.0</h4>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center px-1">
        <StatusSpine currentStage={stage} onNavigate={onNavigate} />
        <div className="text-right pb-4">
          <p className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">Active Identity</p>
          <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">{currentRole}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Trust Cells */}
        <div className="lg:col-span-4 flex flex-col space-y-4">
          <div className="flex justify-between items-center px-1">
            <h1 className="text-lg font-black uppercase tracking-tighter text-white">Trust Cells</h1>
            <div className="flex items-center space-x-2">
              <select
                value={activeScenario}
                onChange={(e) => onScenarioChange(e.target.value)}
                className="bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-white outline-none focus:border-[#39ff14] appearance-none"
              >
                <option value="SCENARIO_A">Acme Solar (Standard)</option>
                <option value="SCENARIO_B">Helios Wind (ESG)</option>
                <option value="SCENARIO_C">Titan Infra (Breach)</option>
              </select>
              <button
                onClick={runSmartExtract}
                disabled={!hasFileData || status === 'extracting'}
                className="flex items-center space-x-2 text-[9px] font-black uppercase tracking-widest text-[#39ff14] bg-[#39ff14]/10 px-3 py-1.5 rounded-lg hover:bg-[#39ff14]/20 disabled:opacity-30"
              >
                {status === 'extracting' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                <span>Smart Extract</span>
              </button>
            </div>
          </div>
          {(Object.entries(passport.required_fields) as [string, FieldReview][]).map(([key, field]) => (
            <div key={key} onMouseEnter={() => { setFocusedField(key); setFocusedPage(field.evidence.page); setFocusedRects(field.evidence.rects || []); setFocusedDoc(passport.passport_meta.source_document.filename || field.evidence.docId || 'FACILITY-001.pdf'); }} className={`glass-panel p-4 rounded-3xl border transition-all relative overflow-hidden group ${editingField === key ? 'border-[#39ff14]/50 ring-2 ring-[#39ff14]/20' : 'border-white/10 hover:border-white/40'} ${focusedField === key ? 'bg-white/[0.04]' : ''}`}>
              <div className="flex justify-between items-start mb-2">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center space-x-2">
                    <div className={`w-1 h-1 rounded-full ${focusedField === key ? 'bg-[#39ff14] animate-pulse' : 'bg-gray-700'}`}></div>
                    <p className={`text-[8px] font-mono uppercase tracking-widest font-black ${focusedField === key ? 'text-[#39ff14]' : 'text-gray-500'}`}>{key.replace(/_/g, ' ')}</p>
                  </div>
                  {editingField === key ? (
                    <input autoFocus value={editValue} onChange={(e) => setEditValue(e.target.value)} className="bg-black/50 border border-[#39ff14]/30 rounded-lg px-2 py-1.5 text-lg font-black text-white outline-none w-full" />
                  ) : (
                    <h3 className="text-2xl font-black text-white tracking-tighter leading-none">{field.value}</h3>
                  )}
                </div>
                <div className="flex flex-col items-end space-y-1">
                  {renderBadge(field)}
                  {!editingField && (<button onClick={() => { setEditingField(key); setEditValue(field.value); }} className="p-1 bg-white/5 hover:bg-white/10 rounded-lg text-gray-600 hover:text-white transition-colors"><Pencil className="w-3 h-3" /></button>)}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/5">
                <div className="flex justify-between items-center text-[8px] font-mono">
                  <span className="text-cyan-400 font-bold uppercase tracking-widest">Clause {field.evidence.clauseRef}</span>
                  <span className="text-gray-600 uppercase">Page {field.evidence.page}</span>
                </div>
                <p className="text-[9px] font-serif italic text-gray-400 line-clamp-1 group-hover:line-clamp-none transition-all">"{field.evidence.anchorQuote}"</p>
                <div className="flex items-center space-x-2 pt-1">
                  <button
                    onClick={() => handleStatusChange(key, 'LEGAL', 'ACCEPTED')}
                    disabled={!canPerformLegal || field.legal.status === 'ACCEPTED' || field.legal.status === 'FLAGGED' || field.risk.status === 'FLAGGED'}
                    className={`flex-1 py-1.5 rounded-lg text-[7px] font-black uppercase tracking-widest transition-all ${field.legal.status === 'ACCEPTED' ? 'bg-[#39ff14] text-black shadow-[0_5px_15px_-5px_#39ff14]' : 'bg-white/5 text-gray-500 border border-white/5 hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed'}`}
                  >
                    {field.legal.status === 'ACCEPTED' ? 'Record OK' : 'Accept Record'}
                  </button>
                  <button
                    onClick={() => handleStatusChange(key, 'RISK', 'VERIFIED')}
                    disabled={!canPerformRisk || field.risk.status === 'VERIFIED' || field.legal.status !== 'ACCEPTED' || field.risk.status === 'FLAGGED'}
                    className={`flex-1 py-1.5 rounded-lg text-[7px] font-black uppercase tracking-widest transition-all ${field.risk.status === 'VERIFIED' ? 'bg-blue-500 text-white shadow-[0_5px_15px_-5px_#3b82f6]' : 'bg-white/5 text-gray-500 border border-white/5 hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed'}`}
                  >
                    {field.risk.status === 'VERIFIED' ? 'Risk Verified' : 'Verify Risk'}
                  </button>
                  <button
                    onClick={() => setReasonTarget({ field: key, type: canPerformRisk ? 'RISK' : 'LEGAL', action: 'FLAGGED' })}
                    disabled={(!canPerformLegal && !canPerformRisk) || field.legal.status === 'FLAGGED' || field.risk.status === 'FLAGGED'}
                    className="p-1.5 bg-white/5 border border-white/5 rounded-lg text-gray-600 hover:text-red-500 hover:border-red-500/30 transition-all disabled:opacity-20"
                    title="Flag for Remediation"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: PDF Viewer */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          {!hasFileData ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              className={`h-[580px] rounded-[32px] border-2 border-dashed flex flex-col items-center justify-center space-y-6 transition-all relative overflow-hidden ${isDragOver ? 'bg-[#39ff14]/10 border-[#39ff14]' : 'bg-white/5 border-white/10'}`}
            >
              <div className="p-8 rounded-full bg-[#39ff14]/10 border border-[#39ff14]/30 animate-pulse relative z-10"><Upload className="w-12 h-12 text-[#39ff14]" /></div>
              <div className="text-center space-y-2 px-10 relative z-10">
                <h2 className="text-2xl font-black uppercase tracking-tighter text-white">Ingest Facility</h2>
                <p className="text-gray-600 font-mono text-[8px] uppercase tracking-[0.3em]">Institutional PDF Source Required</p>
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="application/pdf" />
              <button onClick={() => fileInputRef.current?.click()} className="cta-primary px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] relative z-10">Select Source Artifact</button>
            </div>
          ) : (
            <div className="h-[580px] shadow-2xl relative rounded-[32px] overflow-hidden border border-white/10">
              <PDFViewer
                pageNumber={focusedPage}
                rects={focusedRects}
                activeDocId={focusedDoc}
                onPinSet={(rect) => focusedField && handlePinEvidence(focusedField, rect)}
                fileData={passport.passport_meta.source_document.file_data}
                anchorQuote={focusedField ? passport.required_fields[focusedField].evidence.anchorQuote : null}
              />

              <div className="absolute top-4 right-4 w-56 glass-panel p-4 rounded-[24px] border-[#39ff14]/30 space-y-3 animate-in slide-in-from-right-12 duration-700 shadow-2xl">
                <div className="flex items-center space-x-2 text-[#39ff14]">
                  <ShieldCheck className="w-3 h-3" />
                  <h4 className="text-[9px] font-black uppercase tracking-widest">Sign-off Progress</h4>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[7px] font-mono text-gray-500 uppercase font-black"><span>Legal Record</span><span>{trustGate.acceptedCount}/{trustGate.totalCount}</span></div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden border border-white/5"><div className="h-full bg-[#39ff14] transition-all duration-700" style={{ width: `${(trustGate.acceptedCount / trustGate.totalCount) * 100}%` }}></div></div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[7px] font-mono text-gray-500 uppercase font-black"><span>Risk Control</span><span>{trustGate.verifiedCount}/{trustGate.totalCount}</span></div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden border border-white/5"><div className="h-full bg-blue-500 transition-all duration-700" style={{ width: `${(trustGate.verifiedCount / trustGate.totalCount) * 100}%` }}></div></div>
                  </div>
                </div>
                {trustGate.blockers.length > 0 && (
                  <div className="pt-2 space-y-1">
                    <div className="flex items-center space-x-2 text-[7px] font-mono text-amber-500 uppercase font-black"><AlertCircle className="w-2.5 h-2.5" /><span>Blockers ({trustGate.blockers.length})</span></div>
                    <div className="text-[6px] font-mono text-gray-500 line-clamp-2 uppercase leading-tight">{trustGate.blockers[0]}...</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Institutional Seal Bar */}
          <div className="glass-panel p-5 rounded-[28px] border-[#39ff14]/20 flex items-center justify-between shadow-2xl relative overflow-hidden group">
            {status === 'minting' && (
              <div className="absolute inset-0 bg-[#39ff14]/10 backdrop-blur-sm z-10 flex items-center justify-center space-x-4 animate-in fade-in duration-300">
                <Loader2 className="w-5 h-5 text-[#39ff14] animate-spin" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#39ff14]">Cryptographic Sealing in Progress...</span>
              </div>
            )}

            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-xl transition-all ${trustGate.canMint ? 'bg-[#39ff14]/20 text-[#39ff14] shadow-[0_0_15px_#39ff14]' : 'bg-white/5 text-gray-700 opacity-50'}`}>
                {trustGate.canMint ? <BadgeCheck className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="text-lg font-black uppercase tracking-tighter text-white">Institutional Seal</h3>
                <p className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">
                  {status === 'minting' ? 'GENERATING PASSPORT ID...' : trustGate.canMint ? 'IDENTITY READY FOR ISSUANCE ✓' : 'VALIDATIONS PENDING'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {!trustGate.canMint && trustGate.blockers.length > 0 && (
                <div className="hidden md:flex flex-col items-end text-[7px] font-mono text-gray-500 uppercase tracking-widest mr-4">
                  <span>{trustGate.totalCount - trustGate.acceptedCount} Legal Pending</span>
                  <span>{trustGate.totalCount - trustGate.verifiedCount} Risk Pending</span>
                </div>
              )}
              <button
                onClick={handleMint}
                disabled={!trustGate.canMint || status === 'minting'}
                className={`px-8 py-3.5 rounded-xl flex items-center space-x-3 transition-all relative z-20 ${trustGate.canMint ? 'cta-primary shadow-[0_10px_30px_rgba(57,255,20,0.5)]' : 'bg-white/5 text-gray-800 cursor-not-allowed opacity-40 border border-white/10'}`}
              >
                {status === 'minting' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span className="text-[10px] font-black uppercase tracking-[0.15em]">
                  {isAmendmentMode ? `SEAL ${passport.passport_meta.version}` : 'SEAL PASSPORT'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <ReasonModal isOpen={!!reasonTarget} onClose={() => setReasonTarget(null)} title={reasonTarget?.action === 'FLAGGED' ? "Raise Remediation Flag" : "Institutional Reason"} onSubmit={(reason) => { if (editingField && reasonTarget) { handleEditSubmit(editingField, reason); } else if (reasonTarget) { handleStatusChange(reasonTarget.field, reasonTarget.type, reasonTarget.action, reason); } setReasonTarget(null); }} />
    </div>
  );
};
