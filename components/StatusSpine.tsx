
import React from 'react';
import { Check, ChevronRight } from 'lucide-react';
// Corrected import path for shared types
import { WorkflowStage } from '../types';

interface StatusSpineProps {
  currentStage: WorkflowStage;
  onNavigate?: (step: string) => void;
}

export const StatusSpine: React.FC<StatusSpineProps> = ({ currentStage, onNavigate }) => {
  const stages: { id: WorkflowStage; label: string; target: string }[] = [
    { id: 'draft', label: 'Draft', target: 'mint' },
    { id: 'legal_review', label: 'Legal Review', target: 'mint' },
    { id: 'risk_verify', label: 'Risk Verify', target: 'operations' },
    { id: 'minted', label: 'Minted', target: 'summary' },
    { id: 'monitoring', label: 'Monitoring', target: 'monitor' }
  ];

  const getCurrentIndex = () => stages.findIndex(s => s.id === currentStage);
  const currentIndex = getCurrentIndex();

  const handleStageClick = (target: string) => {
    if (onNavigate) {
      onNavigate(target);
    }
  };

  return (
    <div className="flex items-center space-x-1 mb-8 overflow-x-auto pb-2 scrollbar-hide">
      {stages.map((stage, idx) => {
        const isPast = idx < currentIndex;
        const isCurrent = idx === currentIndex;
        
        return (
          <React.Fragment key={stage.id}>
            <button 
              onClick={() => handleStageClick(stage.target)}
              className={`flex items-center space-x-3 px-4 py-2 rounded-lg border transition-all cursor-pointer group hover:scale-[1.02] active:scale-95 ${
                isCurrent 
                  ? 'bg-[#39ff14]/10 border-[#39ff14] text-[#39ff14] shadow-[0_0_20px_rgba(57,255,20,0.1)]' 
                  : isPast 
                    ? 'border-white/10 text-white opacity-60 hover:opacity-100 hover:border-[#39ff14]/40' 
                    : 'border-white/5 text-gray-700 opacity-40 hover:opacity-100'
              }`}
            >
              <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black transition-colors ${
                isCurrent 
                  ? 'bg-[#39ff14] text-black animate-pulse' 
                  : isPast 
                    ? 'bg-white/10 text-[#39ff14] group-hover:bg-[#39ff14] group-hover:text-black' 
                    : 'bg-white/5 text-gray-800'
              }`}>
                {isPast ? <Check className="w-2.5 h-2.5" /> : idx + 1}
              </div>
              <span className="text-[9px] font-mono font-black uppercase tracking-widest whitespace-nowrap">
                {stage.label}
              </span>
            </button>
            {idx < stages.length - 1 && (
              <ChevronRight className={`w-3 h-3 ${idx < currentIndex ? 'text-[#39ff14]/40' : 'text-white/5'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
