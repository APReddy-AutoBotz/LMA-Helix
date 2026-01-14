
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { ShieldCheck, AlertCircle, TrendingUp, Globe, Building2, Calendar, LayoutGrid, ChevronRight } from 'lucide-react';
// Corrected import path for shared types
import { LoanPassport } from '../types';

interface PortfolioViewProps {
  passport: LoanPassport;
  activeId: string;
  onSelectDeal: (id: string) => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({ passport, activeId, onSelectDeal }) => {
  const deals = useMemo(() => [
    { id: 'HX-9921-X110', name: 'Acme Solar Facility', amount: 500, val: '$500M', status: 'Compliant', sector: 'Renewables' },
    { id: 'HX-DEFAULT', name: 'New Facility Draft', amount: 0, val: '$0M', status: 'Draft', sector: 'Infrastructure' },
    { id: 'HX-1022-P02', name: 'Blue Hydrogen Series B', amount: 1200, val: '$1.2B', status: 'Watch', sector: 'Renewables' },
  ], []);

  const totalValue = useMemo(() => deals.reduce((acc, d) => acc + d.amount, 0) + 6750, [deals]); // 6.75B seed + active

  const healthData = [
    { name: 'Compliant', value: 82, color: '#39ff14' },
    { name: 'Watch', value: 12, color: '#facc15' },
    { name: 'Breach', value: 6, color: '#ef4444' },
  ];

  const exposureData = useMemo(() => [
    { sector: 'Renewables', amount: deals.filter(d => d.sector === 'Renewables').reduce((acc, d) => acc + d.amount, 0) + 700 },
    { sector: 'Real Estate', amount: 1800 },
    { sector: 'Infrastructure', amount: 3200 },
    { sector: 'Telecom', amount: 1100 },
  ], [deals]);

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <h1 className="text-5xl font-black uppercase tracking-tighter text-white">Portfolio Fleet</h1>
          <p className="text-gray-500 font-mono text-xs uppercase tracking-widest opacity-50">Institutional Asset Intelligence Hub</p>
        </div>
        <div className="flex items-center space-x-4 bg-white/5 px-6 py-3 rounded-2xl border border-white/10">
          <Globe className="w-5 h-5 text-blue-500" />
          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Region: GLOBAL</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
         <div className="glass-panel p-8 rounded-[32px] space-y-2">
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Total Facility Value</p>
            <p className="text-3xl font-black text-white">${(totalValue / 1000).toFixed(2)}B</p>
            <div className="flex items-center text-[#39ff14] text-[10px] font-bold">
               <TrendingUp className="w-3 h-3 mr-1" />
               <span>Asset-Linked Sync Active</span>
            </div>
         </div>
         <div className="glass-panel p-8 rounded-[32px] space-y-2">
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Active Twins</p>
            <p className="text-3xl font-black text-white">124</p>
         </div>
         <div className="lg:col-span-2 glass-panel p-6 rounded-[32px] overflow-hidden relative">
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-4">Active Deal Selector</p>
            <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
               {deals.map(d => (
                 <button 
                  key={d.id}
                  onClick={() => onSelectDeal(d.id)}
                  className={`flex-shrink-0 px-6 py-4 rounded-2xl border transition-all text-left space-y-1 ${activeId === d.id ? 'bg-[#39ff14]/10 border-[#39ff14]/30' : 'bg-white/5 border-white/5 hover:border-white/20'}`}
                 >
                    <p className="text-[9px] font-mono text-gray-500 uppercase">{d.id}</p>
                    <p className={`text-xs font-black uppercase tracking-tight ${activeId === d.id ? 'text-[#39ff14]' : 'text-white'}`}>{d.name}</p>
                 </button>
               ))}
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
         <div className="glass-panel p-10 rounded-[40px] space-y-8">
            <h3 className="text-xl font-bold uppercase tracking-widest flex items-center space-x-3">
               <ShieldCheck className="w-5 h-5 text-[#39ff14]" />
               <span className="text-white">Compliance Health</span>
            </h3>
            <div className="h-64 flex items-center">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie data={healthData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        {healthData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                     </Pie>
                     <Tooltip contentStyle={{ background: '#0a111f', border: 'none', borderRadius: '12px', fontSize: '10px' }} />
                  </PieChart>
               </ResponsiveContainer>
               <div className="space-y-4 pr-10">
                  {healthData.map(h => (
                    <div key={h.name} className="flex items-center space-x-3">
                       <div className="w-3 h-3 rounded-full" style={{ backgroundColor: h.color }}></div>
                       <span className="text-xs font-mono text-gray-400 uppercase">{h.name}: {h.value}%</span>
                    </div>
                  ))}
               </div>
            </div>
         </div>

         <div className="glass-panel p-10 rounded-[40px] space-y-8">
            <h3 className="text-xl font-bold uppercase tracking-widest flex items-center space-x-3">
               <Building2 className="w-5 h-5 text-blue-500" />
               <span className="text-white">Sector Concentration ($M)</span>
            </h3>
            <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={exposureData}>
                     <XAxis dataKey="sector" hide />
                     <YAxis hide />
                     <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: '#0a111f', border: 'none', borderRadius: '12px', fontSize: '10px' }} />
                     <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                        {exposureData.map((entry, index) => <Cell key={`cell-${index}`} fill="#3b82f6" fillOpacity={0.8} />)}
                     </Bar>
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>
    </div>
  );
};
