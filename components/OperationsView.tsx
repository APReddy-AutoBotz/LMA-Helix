
import React, { useState } from 'react';
import { ListTodo, Search, Filter, Clock, User, Sparkles, Loader2, ChevronRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { gemini } from "../ai";

interface OperationsViewProps {
  onNavigate: (step: string) => void;
}

export const OperationsView: React.FC<OperationsViewProps> = ({ onNavigate }) => {
  const [activeQueue, setActiveQueue] = useState<'triage' | 'approval' | 'remediation'>('triage');
  const [triagingId, setTriagingId] = useState<string | null>(null);
  const [triageResult, setTriageResult] = useState<any>(null);

  const tickets = [
    { id: 'CASE-10293', title: 'Low Confidence Extraction: Borrower', priority: 'HIGH', status: 'NEW', assigned: 'S. Chen', sla: '2h remaining', type: 'triage', target: 'mint' },
    { id: 'CASE-10294', title: 'Leverage Ratio Breach Triage', priority: 'CRITICAL', status: 'IN_PROGRESS', assigned: 'M. Ross', sla: '30m overdue', type: 'triage', target: 'monitor' },
    { id: 'CASE-10295', title: 'Amendment Approval: HX-9921 v1.1', priority: 'MEDIUM', status: 'PENDING', assigned: 'Unassigned', sla: '1d remaining', type: 'approval', target: 'mint' },
    { id: 'CASE-10296', title: 'ESG KPI Verification Required', priority: 'LOW', status: 'NEW', assigned: 'D. Wright', sla: '3d remaining', type: 'remediation', target: 'esg' },
  ];

  const filteredTickets = tickets.filter(t => t.type === activeQueue || (activeQueue === 'triage' && (t.type === 'triage' || t.type === 'approval' || t.type === 'remediation')));

  const runAiTriage = async (ticket: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setTriagingId(ticket.id);
    try {
      // Using gemini-3-pro-preview for complex operational analysis and reasoning tasks.
      const response = await gemini.generateContent({
        model: "gemini-3-pro-preview",
        contents: `Analyze this operational alert: ${ticket.title} (${ticket.priority})`,
        config: {
          systemInstruction: 'You are an Operations Triage Agent. Determine remediation steps for a covenant breach or extraction alert. Output JSON only. Format: {"immediate_actions": ["string"], "waiver_eligibility": boolean, "notice_to_lenders_required": boolean, "precedent_search_terms": ["string"]}',
          responseMimeType: "application/json"
        },
      });
      if (response.text) {
        setTriageResult({ id: ticket.id, ...JSON.parse(response.text) });
      }
    } catch (err) {
      console.error("AI Triage failed", err);
    } finally {
      setTriagingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <h1 className="text-5xl font-black uppercase tracking-tighter text-white">Ops Queue</h1>
          <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">Helix Institutional Workflow Terminal</p>
        </div>
        <div className="flex space-x-2 p-1 bg-white/5 rounded-2xl border border-white/10">
          {(['triage', 'approval', 'remediation'] as const).map(q => (
            <button 
              key={q} 
              onClick={() => setActiveQueue(q)}
              className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${activeQueue === q ? 'bg-[#39ff14] text-black' : 'text-gray-500 hover:text-white'}`}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-panel p-8 rounded-[40px] space-y-6">
         <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
               <input type="text" placeholder="SEARCH WORK QUEUE..." className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-6 text-xs font-mono text-white outline-none focus:border-[#39ff14]" />
            </div>
         </div>

         <div className="space-y-3">
            {filteredTickets.map(ticket => (
              <div key={ticket.id} className="space-y-3">
                <div 
                  onClick={() => onNavigate(ticket.target)}
                  className="group p-6 bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-between hover:bg-[#39ff14]/5 hover:border-[#39ff14]/30 transition-all cursor-pointer"
                >
                  <div className="flex items-center space-x-6">
                      <div className={`w-2 h-10 rounded-full ${ticket.priority === 'CRITICAL' ? 'bg-red-500' : ticket.priority === 'HIGH' ? 'bg-yellow-500' : 'bg-blue-500'}`}></div>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-3">
                            <span className="text-[10px] font-mono font-black text-[#39ff14]">{ticket.id}</span>
                            <span className="text-xs font-bold text-white uppercase tracking-tight">{ticket.title}</span>
                        </div>
                        <div className="flex items-center space-x-4 text-[9px] font-mono text-gray-600 uppercase">
                            <div className="flex items-center space-x-1"><User className="w-3 h-3" /><span>{ticket.assigned}</span></div>
                            <div className="flex items-center space-x-1"><Clock className="w-3 h-3" /><span>{ticket.sla}</span></div>
                        </div>
                      </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                      <button 
                        onClick={(e) => runAiTriage(ticket, e)}
                        className="p-2 bg-white/5 rounded-lg text-[#39ff14] hover:bg-[#39ff14]/10 transition-colors"
                        title="AI Triage Assistant"
                      >
                        {triagingId === ticket.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      </button>
                      <span className={`px-3 py-1 rounded-md text-[9px] font-black border ${ticket.status === 'NEW' ? 'border-blue-500/30 text-blue-500' : 'border-[#39ff14]/30 text-[#39ff14]'}`}>{ticket.status}</span>
                      <ChevronRight className="w-5 h-5 text-gray-700" />
                  </div>
                </div>

                {triageResult?.id === ticket.id && (
                  <div className="ml-8 p-6 bg-white/5 border-l-2 border-[#39ff14] rounded-r-2xl space-y-4 animate-in slide-in-from-left-4 duration-300">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-mono font-black text-[#39ff14] uppercase tracking-widest">AI Triage Intelligence</h4>
                      <button onClick={() => setTriageResult(null)} className="text-gray-600 hover:text-white">×</button>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <p className="text-[9px] font-mono text-gray-500 uppercase">Immediate Actions</p>
                        <ul className="text-[10px] space-y-1 text-gray-300">
                          {triageResult.immediate_actions.map((a: string) => <li key={a}>• {a}</li>)}
                        </ul>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-[9px] font-mono">
                          <span className="text-gray-500">Waiver Eligible</span>
                          <span className={triageResult.waiver_eligibility ? 'text-[#39ff14]' : 'text-red-500'}>{triageResult.waiver_eligibility ? 'YES' : 'NO'}</span>
                        </div>
                        <div className="flex justify-between text-[9px] font-mono">
                          <span className="text-gray-500">Notice Required</span>
                          <span className={triageResult.notice_to_lenders_required ? 'text-yellow-500' : 'text-gray-400'}>{triageResult.notice_to_lenders_required ? 'MANDATORY' : 'OPTIONAL'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
         </div>
      </div>
    </div>
  );
};
