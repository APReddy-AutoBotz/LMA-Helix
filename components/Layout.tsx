
import React, { useState, useEffect } from 'react';
import { Shield, Activity, Leaf, FileText, Download, ShieldAlert, History, X, Lock, AlertTriangle, Briefcase, LayoutDashboard, ListTodo, Share2, Users, Terminal, ChevronLeft, Wifi, WifiOff, CloudUpload, Cloud, Clock, ShieldCheck } from 'lucide-react';
import { LoanPassport, AuditEvent, UserRole } from '../types';
import { ExportModal } from './ExportModal';

interface LayoutProps {
  children: React.ReactNode;
  currentStep: string;
  onNavigate: (step: any) => void;
  onHomeClick: () => void;
  auditLog: AuditEvent[];
  passport: LoanPassport;
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  onAudit: (event: any) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentStep, onNavigate, onHomeClick, auditLog, passport, currentRole, onRoleChange, onAudit }) => {
  const [showSecurity, setShowSecurity] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const navItems = [
    { id: 'command-center', label: 'Command Center', icon: Terminal, roles: ['Operations Analyst', 'Risk Officer', 'Legal Reviewer', 'Portfolio Manager'] },
    { id: 'portfolio', label: 'Portfolio', icon: LayoutDashboard, roles: ['Portfolio Manager', 'Operations Analyst', 'Risk Officer'] },
    { id: 'operations', label: 'Ops Queue', icon: ListTodo, roles: ['Operations Analyst', 'Risk Officer'] },
    { id: 'mint', label: 'Ingest', icon: Shield, roles: ['Legal Reviewer', 'Operations Analyst', 'Risk Officer'] },
    { id: 'monitor', label: 'Monitor', icon: Activity, roles: ['Operations Analyst', 'Risk Officer', 'Portfolio Manager'] },
    { id: 'esg', label: 'ESG', icon: Leaf, roles: ['Risk Officer', 'Operations Analyst'] },
    { id: 'impact', label: 'Commercial ROI', icon: Activity, roles: ['Operations Analyst', 'Risk Officer', 'Portfolio Manager', 'Legal Reviewer'] },
    { id: 'integrations', label: 'API / Webhooks', icon: Share2, roles: ['Security Officer', 'Operations Analyst'] },
  ];

  const roles: UserRole[] = ['Legal Reviewer', 'Operations Analyst', 'Risk Officer', 'Portfolio Manager', 'Security Officer'];

  const handleGoBack = () => {
    window.history.back();
  };

  const handleDownloadJson = (versionId: string) => {
    const data = JSON.stringify(passport, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LMA_Helix_${passport.passport_meta.passport_id}_${versionId}_Twin.json`;
    a.click();
    setShowExportModal(false);
    onAudit({ action: 'EXPORT_JSON', notes: `Digital Twin exported (JSON) for version ${versionId}` });
  };

  const handleDownloadCsv = (versionId: string) => {
    const headers = ["event_id", "timestamp", "actor", "action", "notes"];
    const rows = auditLog.map(e => [e.event_id, e.timestamp, e.actor, e.action, `"${e.notes?.replace(/"/g, '""')}"`].join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LMA_Helix_${passport.passport_meta.passport_id}_${versionId}_Audit.csv`;
    a.click();
    setShowExportModal(false);
    onAudit({ action: 'EXPORT_CSV', notes: `Audit Log exported (CSV) for version ${versionId}` });
  };

  const handlePrint = (versionId: string) => {
    onNavigate('ddpack');
    setShowExportModal(false);
    onAudit({ action: 'EXPORT_PDF', notes: `Institutional DD Pack generated for version ${versionId}` });
  };

  const isDDPackView = currentStep === 'ddpack';
  const filteredNav = navItems.filter(item => item.roles.includes(currentRole));
  const pendingSyncCount = auditLog.filter(e => e.syncStatus === 'queued').length;

  return (
    <div className={`min-h-screen flex flex-col relative print:bg-white print:text-black ${isDDPackView ? 'bg-white' : 'bg-transparent'}`}>

      {/* Connectivity Banner */}
      {!isOnline && (
        <div className="bg-red-500 text-white px-6 py-2 flex items-center justify-center space-x-3 text-[10px] font-black uppercase tracking-[0.2em] animate-in slide-in-from-top-full duration-500 z-[1000]">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Local Node Offline • Actions will be queued for synchronization</span>
        </div>
      )}

      <header className={`flex-none sticky top-0 z-[100] glass-panel border-b border-white/10 px-6 py-4 flex items-center justify-between print:hidden ${isDDPackView ? 'hidden' : ''}`}>
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleGoBack}
              className="p-1.5 bg-white/5 border border-white/10 rounded-lg text-gray-500 hover:text-[#39ff14] hover:border-[#39ff14]/50 transition-all active:scale-90"
              title="Go Back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            {currentStep !== 'command-center' && (
              <button
                onClick={() => onNavigate('command-center')}
                className="flex items-center space-x-2 px-3 py-1.5 bg-[#39ff14]/10 border border-[#39ff14]/30 rounded-lg text-[#39ff14] hover:bg-[#39ff14]/20 transition-all active:scale-95 group"
                title="Back to Command Center"
              >
                <Terminal className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Command Center</span>
              </button>
            )}
            <button onClick={onHomeClick} className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 rounded bg-[#39ff14]/10 border border-[#39ff14] flex items-center justify-center text-[#39ff14] font-black text-xs">HX</div>
              <span className="text-lg font-black tracking-tight uppercase">LMA <span className="text-[#39ff14]">Helix</span></span>
            </button>
          </div>

          <nav className="hidden xl:flex items-center space-x-1">
            {filteredNav.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg transition-all ${currentStep === item.id
                  ? 'bg-[#39ff14]/10 text-[#39ff14] border border-[#39ff14]/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
              >
                <item.icon className="w-3 h-3" />
                <span className="font-semibold text-[9px] uppercase tracking-wider">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          {/* Persistence HUD */}
          <div className="hidden md:flex items-center space-x-3 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg">
            {isOnline ? <Wifi className="w-3 h-3 text-[#39ff14]" /> : <WifiOff className="w-3 h-3 text-red-500" />}
            <div className="h-3 w-px bg-white/10"></div>
            {pendingSyncCount > 0 ? (
              <div className="flex items-center space-x-2 text-amber-500">
                <CloudUpload className="w-3 h-3 animate-pulse" />
                <span className="text-[9px] font-mono font-bold uppercase">{pendingSyncCount} QUEUED</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-gray-500">
                <Cloud className="w-3 h-3 text-[#39ff14]" />
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest">SECURED</span>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
              className="flex items-center space-x-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
            >
              <Users className="w-4 h-4 text-blue-400" />
              <span className="text-[10px] font-mono font-bold text-gray-300 uppercase tracking-widest">{currentRole}</span>
            </button>
            {showRoleSwitcher && (
              <div className="absolute top-full right-0 mt-2 w-56 bg-[#0a111f] border border-white/10 rounded-xl overflow-hidden shadow-2xl z-[110] animate-in slide-in-from-top-2">
                {roles.map(role => (
                  <button
                    key={role}
                    onClick={() => { onRoleChange(role); setShowRoleSwitcher(false); }}
                    className={`w-full text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${currentRole === role ? 'bg-[#39ff14]/10 text-[#39ff14]' : 'text-gray-400 hover:bg-white/5'}`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button onClick={() => setShowAudit(!showAudit)} className="p-2 text-gray-400 hover:text-white relative">
            <History className="w-5 h-5" />
            {auditLog.length > 0 && <span className="absolute top-0 right-0 bg-[#39ff14] text-black text-[8px] font-bold px-1 rounded-full">{auditLog.length}</span>}
          </button>

          <div className="h-6 w-px bg-white/10"></div>

          <button
            onClick={() => setShowExportModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-[#39ff14] text-black rounded-lg text-xs font-black uppercase tracking-widest hover:brightness-110"
          >
            <Download className="w-4 h-4" />
            <span>EXPORT PACK</span>
          </button>

          <button onClick={() => setShowSecurity(true)} className="p-2 text-gray-400 hover:text-white">
            <ShieldAlert className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className={`flex-1 relative ${isDDPackView ? 'p-0' : 'container mx-auto px-6 py-8'} print:p-0`}>
        {!isDDPackView && <div className="scan-line !opacity-[0.02]"></div>}
        {children}
      </main>

      {showAudit && (
        <div className="fixed inset-y-0 right-0 w-96 bg-[#03070f] border-l border-white/10 z-[150] shadow-2xl p-6 overflow-hidden animate-in slide-in-from-right duration-300 flex flex-col">
          <div className="flex justify-between items-center mb-8 flex-none">
            <h3 className="text-lg font-black uppercase tracking-widest text-white">Master Audit Log</h3>
            <button onClick={() => setShowAudit(false)}><X className="w-5 h-5 text-gray-500 hover:text-white" /></button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-6">
            {auditLog.map((event) => (
              <div key={event.event_id} className={`p-5 bg-white/5 border border-white/5 rounded-2xl space-y-3 relative overflow-hidden transition-all hover:bg-white/[0.08] ${event.syncStatus === 'queued' ? 'border-amber-500/20' : 'border-l-2 border-l-[#39ff14]'}`}>
                {event.syncStatus === 'queued' && <div className="absolute top-0 right-0 w-1 h-full bg-amber-500 animate-pulse"></div>}
                <div className="flex justify-between items-start text-[9px] font-mono">
                  <div className="space-y-1">
                    <span className={`${event.syncStatus === 'queued' ? 'text-amber-500' : 'text-[#39ff14]'} font-black uppercase tracking-widest`}>{event.action}</span>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(event.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                  {event.syncStatus === 'queued' ? (
                    <span className="text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-tighter">Sync Queued</span>
                  ) : (
                    <Cloud className="w-3.5 h-3.5 text-[#39ff14] opacity-40" />
                  )}
                </div>
                <p className="text-xs font-bold text-white leading-relaxed">{event.notes}</p>
                <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[8px] font-mono text-gray-600">
                  <span>ACTOR: {event.actor}</span>
                  <span>ID: {event.event_id.substring(0, 10)}</span>
                </div>
              </div>
            ))}
            {auditLog.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-20">
                <History className="w-12 h-12" />
                <p className="text-[10px] font-mono uppercase tracking-widest">No Events Recorded</p>
              </div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex-none">
            <div className="bg-white/5 p-4 rounded-xl flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">Cloud Integrity Hash</p>
                <p className="text-[9px] font-mono text-white font-bold uppercase truncate max-w-[140px]">hx_root_8271x_v3_secure</p>
              </div>
              <ShieldCheck className="w-5 h-5 text-[#39ff14] opacity-50" />
            </div>
          </div>
        </div>
      )}

      {showSecurity && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[200] p-6 backdrop-blur-xl">
          <div className="max-md w-full glass-panel border-[#39ff14]/30 rounded-3xl p-10 space-y-8 relative overflow-hidden">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3 text-[#39ff14]">
                <Lock className="w-6 h-6" />
                <h2 className="text-xl font-bold uppercase tracking-tighter">Enterprise Governance</h2>
              </div>
              <button onClick={() => setShowSecurity(false)}><X className="w-6 h-6" /></button>
            </div>
            <div className="space-y-6 text-sm text-gray-400 leading-relaxed font-mono text-[10px] uppercase">
              <p>Environment: <span className="text-white">PROD_GLOBAL</span></p>
              <p>Encryption: <span className="text-white">AES-256-GCM / TLS 1.3</span></p>
              <p>Retention Policy: <span className="text-white">7 YEARS / LEGAL HOLD ACTIVE</span></p>
              <p>Tenant Isolation: <span className="text-white">VPC PEERED / RLS ENFORCED</span></p>
            </div>
            <button onClick={() => setShowSecurity(false)} className="w-full py-4 border border-[#39ff14]/30 rounded-xl text-[#39ff14] text-xs font-black uppercase tracking-widest hover:bg-[#39ff14]/10">Acknowledge Policy</button>
          </div>
        </div>
      )}

      {showExportModal && (
        <ExportModal
          passport={passport}
          currentRole={currentRole}
          onClose={() => setShowExportModal(false)}
          onPrint={handlePrint}
          onDownloadJson={handleDownloadJson}
          onDownloadCsv={handleDownloadCsv}
        />
      )}

      {!isDDPackView && (
        <footer className="flex-none py-6 px-6 border-t border-white/5 text-center text-[9px] text-gray-600 font-mono tracking-[0.4em] uppercase print:hidden">
          LMA Helix Enterprise v3.5.0 • Institutional Infrastructure
        </footer>
      )}
    </div>
  );
};
