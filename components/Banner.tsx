
import React from 'react';
import { AlertCircle, Info, ShieldAlert, Zap } from 'lucide-react';

interface BannerProps {
  type: 'legal' | 'risk' | 'ops';
  message: string;
}

export const Banner: React.FC<BannerProps> = ({ type, message }) => {
  const config = {
    legal: {
      color: 'text-[#39ff14]',
      bg: 'bg-[#39ff14]/5',
      border: 'border-[#39ff14]/20',
      icon: ShieldAlert,
      label: 'LEGAL REVIEW REQUIRED'
    },
    risk: {
      color: 'text-purple-400',
      bg: 'bg-purple-400/5',
      border: 'border-purple-400/20',
      icon: Info,
      label: 'VERIFY ESG EVIDENCE'
    },
    ops: {
      color: 'text-blue-400',
      bg: 'bg-blue-400/5',
      border: 'border-blue-400/20',
      icon: Zap,
      label: 'COVENANT COMPLIANCE CHECK DUE'
    }
  }[type];

  const Icon = config.icon;

  return (
    <div className={`flex items-center justify-between p-4 rounded-2xl border ${config.bg} ${config.border} mb-8 animate-in slide-in-from-top-4 duration-500`}>
      <div className="flex items-center space-x-4">
        <div className={`p-2 rounded-lg bg-black/40 ${config.color}`}>
           <Icon className="w-5 h-5" />
        </div>
        <div>
           <p className={`text-[10px] font-mono font-black uppercase tracking-[0.2em] ${config.color}`}>{config.label}</p>
           <p className="text-xs font-bold text-white uppercase tracking-tight">{message}</p>
        </div>
      </div>
      <button className={`px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest text-white hover:bg-white/10 transition-all`}>
        Acknowledge Task
      </button>
    </div>
  );
};
