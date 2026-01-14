
import React, { useState } from 'react';
import { Share2, Code, Zap, Key, Copy, CheckCircle2, Terminal, ExternalLink, Activity } from 'lucide-react';

export const IntegrationsView = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const apiEndpoints = [
    { method: 'GET', path: '/v1/passports', desc: 'List all digital twins for tenant.' },
    { method: 'POST', path: '/v1/ingest', desc: 'Trigger document extraction pipeline.' },
    { method: 'GET', path: '/v1/portfolio/health', desc: 'Aggregate exposure analytics.' },
    { method: 'POST', path: '/v1/webhooks', desc: 'Register callback URL.' },
  ];

  const webhooks = [
    { event: 'passport.minted', desc: 'Triggered when a new digital twin is finalized.' },
    { event: 'covenant.breached', desc: 'Triggered upon financial test failure.' },
    { event: 'version.diff_ready', desc: 'Triggered when amendment parsing is complete.' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <h1 className="text-5xl font-black uppercase tracking-tighter text-white">Integrations Hub</h1>
          <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">API-First Institutional Connectivity</p>
        </div>
        <div className="flex items-center space-x-4 bg-white/5 px-6 py-3 rounded-2xl border border-white/10">
          <Terminal className="w-5 h-5 text-blue-500" />
          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">SDK Version: 1.2.4</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
         <div className="lg:col-span-2 space-y-8">
            <div className="glass-panel p-10 rounded-[40px] space-y-8">
               <h3 className="text-xl font-bold uppercase tracking-widest flex items-center space-x-3">
                  <Code className="w-5 h-5 text-[#39ff14]" />
                  <span className="text-white">REST API Documentation</span>
               </h3>
               <div className="space-y-4">
                  {apiEndpoints.map((ep) => (
                    <div key={ep.path} className="flex items-center justify-between p-5 bg-white/5 border border-white/5 rounded-2xl group hover:border-[#39ff14]/30 transition-all">
                       <div className="flex items-center space-x-6">
                          <span className={`px-3 py-1 rounded text-[9px] font-black ${ep.method === 'GET' ? 'bg-blue-500/20 text-blue-500' : 'bg-[#39ff14]/20 text-[#39ff14]'}`}>{ep.method}</span>
                          <span className="text-xs font-mono text-white">{ep.path}</span>
                       </div>
                       <span className="text-[10px] text-gray-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">{ep.desc}</span>
                    </div>
                  ))}
               </div>
            </div>

            <div className="glass-panel p-10 rounded-[40px] space-y-8">
               <h3 className="text-xl font-bold uppercase tracking-widest flex items-center space-x-3">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  <span className="text-white">Webhook Subscriptions</span>
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {webhooks.map((wh) => (
                    <div key={wh.event} className="p-6 bg-white/5 border border-white/10 rounded-3xl space-y-2">
                       <p className="text-[10px] font-mono text-yellow-500 font-black uppercase tracking-widest">{wh.event}</p>
                       <p className="text-xs text-gray-400 leading-relaxed">{wh.desc}</p>
                    </div>
                  ))}
               </div>
            </div>
         </div>

         <div className="space-y-8">
            <div className="glass-panel p-10 rounded-[40px] space-y-6">
               <h3 className="text-xl font-bold uppercase tracking-widest flex items-center space-x-3">
                  <Key className="w-5 h-5 text-purple-500" />
                  <span className="text-white">Access Keys</span>
               </h3>
               <div className="space-y-4">
                  <div className="p-4 bg-black/50 border border-white/10 rounded-xl relative group">
                     <p className="text-[9px] font-mono text-gray-600 uppercase mb-2">Production Key</p>
                     <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-white truncate">hx_live_9281...8E92</span>
                        <button onClick={() => copyToClipboard('hx_live_92812739182738E92', 'prod')} className="text-gray-500 hover:text-white transition-colors">
                           {copiedKey === 'prod' ? <CheckCircle2 className="w-4 h-4 text-[#39ff14]" /> : <Copy className="w-4 h-4" />}
                        </button>
                     </div>
                  </div>
                  <div className="p-4 bg-black/50 border border-white/10 rounded-xl relative group">
                     <p className="text-[9px] font-mono text-gray-600 uppercase mb-2">Sandbox Key</p>
                     <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-white truncate">hx_test_0011...A12B</span>
                        <button onClick={() => copyToClipboard('hx_test_001122334455A12B', 'test')} className="text-gray-500 hover:text-white transition-colors">
                           {copiedKey === 'test' ? <CheckCircle2 className="w-4 h-4 text-[#39ff14]" /> : <Copy className="w-4 h-4" />}
                        </button>
                     </div>
                  </div>
               </div>
            </div>

            <div className="glass-panel p-10 rounded-[40px] space-y-6 bg-[#39ff14]/5 border-[#39ff14]/20">
               <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#39ff14]">Connectivity</h4>
                  <Activity className="w-4 h-4 text-[#39ff14] animate-pulse" />
               </div>
               <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-mono">
                     <span className="text-gray-500 uppercase">Gateway Status</span>
                     <span className="text-[#39ff14] font-bold">OPERATIONAL</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono">
                     <span className="text-gray-500 uppercase">Avg Response</span>
                     <span className="text-white">~120ms</span>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};
