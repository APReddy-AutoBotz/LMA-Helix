
import React from 'react';
import {
  TrendingUp, Clock, ShieldCheck, Zap, BarChart3, Users,
  ArrowUpRight, AlertCircle, CheckCircle2, DollarSign,
  PieChart as PieChartIcon, Activity
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, Cell, PieChart, Pie
} from 'recharts';

const ROI_DATA = [
  { name: 'Manual Ingest', hours: 14, label: 'Traditional' },
  { name: 'Helix AI', hours: 4, label: 'Helix' },
];

const RISK_REDUCTION = [
  { name: 'Data Mismatch', initial: 12, reduced: 2 },
  { name: 'Covenant Breach', initial: 8, reduced: 1 },
  { name: 'Legal Discrepancy', initial: 15, reduced: 3 },
];

const IMPACT_METRICS = [
  {
    label: "Efficiency Gain",
    value: "1,240",
    sub: "Total Hours Saved (Annualized)",
    icon: Clock,
    color: "text-[#39ff14]",
    bg: "bg-[#39ff14]/10"
  },
  {
    label: "Operational Risk",
    value: "14",
    sub: "Risk Events Deflected pre-settlement",
    icon: ShieldCheck,
    color: "text-blue-400",
    bg: "bg-blue-400/10"
  },
  {
    label: "Regulatory Pace",
    value: "10x",
    sub: "Faster 'Digital Twin' creation",
    icon: Zap,
    color: "text-amber-400",
    bg: "bg-amber-400/10"
  },
  {
    label: "Audit Savings",
    value: "$420k",
    sub: "ROI saving per desk/annum",
    icon: DollarSign,
    color: "text-[#39ff14]",
    bg: "bg-[#39ff14]/10"
  }
];

export const BusinessValueDashboard: React.FC = () => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-[#39ff14]">
            <BarChart3 className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Commercial Viability Ledger</span>
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-white">Impact Analysis</h1>
        </div>
        <div className="text-right">
          <p className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">Global Aggregate Metrics</p>
          <div className="flex items-center space-x-2 text-[#39ff14]">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xl font-black">Institutional Ready</span>
          </div>
        </div>
      </div>

      {/* Top Level Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {IMPACT_METRICS.map((metric, idx) => (
          <div key={idx} className="glass-panel p-6 rounded-[32px] border-white/5 hover:border-white/20 transition-all group overflow-hidden relative">
            <div className={`absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-110 transition-transform duration-700`}>
              <metric.icon size={80} />
            </div>
            <div className="space-y-4">
              <div className={`w-10 h-10 rounded-2xl ${metric.bg} flex items-center justify-center ${metric.color}`}>
                <metric.icon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-[0.2em] font-bold">{metric.label}</p>
                <h3 className={`text-4xl font-black tracking-tighter ${metric.color}`}>{metric.value}</h3>
                <p className="text-[9px] font-mono text-gray-400 uppercase tracking-widest leading-tight">{metric.sub}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Efficiency Comparison */}
        <div className="lg:col-span-7 glass-panel p-8 rounded-[40px] border-white/5 space-y-8">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <h4 className="text-sm font-black uppercase tracking-widest text-[#39ff14]">Processing Velocity</h4>
              <p className="text-xs text-gray-500 max-w-sm">Average hours per facility agreement: Ingestion to Minted Digital Twin.</p>
            </div>
            <div className="bg-white/5 rounded-xl px-4 py-2 text-center border border-white/10">
              <p className="text-[8px] font-mono text-gray-500 uppercase">Efficiency Delta</p>
              <p className="text-sm font-black text-[#39ff14]">-10.2 hrs</p>
            </div>
          </div>

          <div className="h-[280px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ROI_DATA} layout="vertical" margin={{ left: -20, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" hide />
                <YAxis
                  dataKey="label"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#666', fontSize: 10, fontWeight: 'bold' }}
                />
                <Tooltip
                  cursor={{ fill: 'transparent' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-black/90 border border-white/10 p-3 rounded-xl backdrop-blur-md">
                          <p className="text-[10px] font-black text-white uppercase mb-1">{payload[0].payload.name}</p>
                          <p className="text-lg font-black text-[#39ff14]">{payload[0].value} Hours</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="hours" radius={[0, 12, 12, 0]} barSize={40}>
                  {ROI_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 1 ? '#39ff14' : 'rgba(255,255,255,0.1)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-4 border-t border-white/5">
            <div className="space-y-1">
              <p className="text-[9px] font-mono text-gray-500 uppercase">Legacy Cost</p>
              <p className="text-xl font-black text-white">$1.2k avg</p>
            </div>
            <div className="space-y-1">
              <p className="text-[9px] font-mono text-gray-500 uppercase">Helix Unit Cost</p>
              <p className="text-xl font-black text-[#39ff14]">$140 avg</p>
            </div>
            <div className="space-y-1">
              <p className="text-[9px] font-mono text-gray-500 uppercase">Operational Scale</p>
              <p className="text-xl font-black text-blue-400">8.5x Cap</p>
            </div>
          </div>
        </div>

        {/* Risk Mitigation */}
        <div className="lg:col-span-5 glass-panel p-8 rounded-[40px] border-white/5 flex flex-col justify-between">
          <div className="space-y-2">
            <h4 className="text-sm font-black uppercase tracking-widest text-red-400">Risk Deflection</h4>
            <p className="text-xs text-gray-500">Document discrepancies caught pre-settlement vs manual audits.</p>
          </div>

          <div className="space-y-6 my-8">
            {RISK_REDUCTION.map((item, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-end text-[9px] font-mono text-gray-400 uppercase tracking-widest">
                  <span>{item.name}</span>
                  <div className="flex items-center space-x-2">
                    <span className="line-through opacity-40">{item.initial}%</span>
                    <ArrowUpRight className="w-3 h-3 text-[#39ff14]" />
                    <span className="text-white font-black">{item.reduced}%</span>
                  </div>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-red-500/30 transition-all duration-1000"
                    style={{ width: `${(item.initial / 15) * 100}%` }}
                  ></div>
                  <div
                    className="h-full bg-[#39ff14] transition-all duration-1000"
                    style={{ width: `${(item.reduced / 15) * 100}%`, marginLeft: `-${(item.initial / 15) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#39ff14]/5 border border-[#39ff14]/10 p-5 rounded-3xl space-y-3">
            <div className="flex items-center space-x-2 text-[#39ff14]">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">LMA Alignment Score</span>
            </div>
            <p className="text-[10px] text-gray-400 font-mono leading-relaxed">
              Helix architecture ensures <span className="text-white">Full Transparency</span> and <span className="text-white">Deterministic Verification</span>, directly supporting LMA's mission for more robust loan markets.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-[32px] border-white/5 flex items-center space-x-4">
          <div className="p-3 bg-blue-400/10 rounded-xl text-blue-400"><Users className="w-6 h-6" /></div>
          <div>
            <p className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">Target Userbase</p>
            <p className="text-lg font-black text-white">Lead Arrangers • Agents</p>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-[32px] border-white/5 flex items-center space-x-4">
          <div className="p-3 bg-[#39ff14]/10 rounded-xl text-[#39ff14]"><Activity className="w-6 h-6" /></div>
          <div>
            <p className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">API Scalability</p>
            <p className="text-lg font-black text-white">High (REST + GraphQL)</p>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-[32px] border-white/5 flex items-center space-x-4">
          <div className="p-3 bg-amber-400/10 rounded-xl text-amber-400"><TrendingUp className="w-6 h-6" /></div>
          <div>
            <p className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">Market Ready</p>
            <p className="text-lg font-black text-white">Q1 2026 Targeted</p>
          </div>
        </div>
      </div>
    </div>
  );
};
