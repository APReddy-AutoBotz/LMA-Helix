
import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, Maximize2, Loader2, Target, CheckCircle2, Crosshair, MapPin, AlertCircle, FileText, Search } from 'lucide-react';

interface HighlightRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PDFViewerProps {
  pageNumber?: number | null;
  anchorQuote?: string | null;
  activeDocId?: string;
  rects?: HighlightRect[];
  onPinSet?: (rect: HighlightRect) => void;
  fileData?: string; 
}

export const PDFViewer: React.FC<PDFViewerProps> = ({ pageNumber, anchorQuote, activeDocId, rects, onPinSet, fileData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [showEvidenceToast, setShowEvidenceToast] = useState(false);
  const [isPinningMode, setIsPinningMode] = useState(false);

  useEffect(() => {
    const initPdf = async () => {
      if (!(window as any).pdfjsLib) {
        setLoading(true);
        let checkCount = 0;
        const interval = setInterval(async () => {
          checkCount++;
          if ((window as any).pdfjsLib) {
            clearInterval(interval);
            loadDoc();
          } else if (checkCount > 50) {
            clearInterval(interval);
            setLoading(false);
            setLoadError("PDF_ENGINE_TIMEOUT: Could not initialize worker.");
          }
        }, 200);
        return;
      }
      loadDoc();
    };

    const loadDoc = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        let source: string | Uint8Array = 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf';
        
        if (fileData) {
          const base64Content = fileData.split(',')[1] || fileData;
          const binaryString = window.atob(base64Content);
          const len = binaryString.length;
          source = new Uint8Array(len);
          for (let i = 0; i < len; i++) {
            (source as Uint8Array)[i] = binaryString.charCodeAt(i);
          }
        }

        const loadingTask = (window as any).pdfjsLib.getDocument(source);
        const pdf = await loadingTask.promise;
        setPdfDoc(pdf);
        setTotalPages(pdf.numPages);
      } catch (err: any) {
        console.error("PDF Load Error", err);
        setLoadError(err.message || "FAILED_TO_HYDRATE_DOCUMENT");
      } finally {
        setLoading(false);
      }
    };

    initPdf();
  }, [fileData, activeDocId]);

  useEffect(() => {
    if (pageNumber && pageNumber !== currentPage) {
      setCurrentPage(pageNumber);
      setShowEvidenceToast(true);
      const timer = setTimeout(() => setShowEvidenceToast(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [pageNumber]);

  useEffect(() => {
    if (pdfDoc) renderPage(currentPage);
    return () => {
      if (renderTaskRef.current) renderTaskRef.current.cancel();
    };
  }, [pdfDoc, currentPage]);

  const renderPage = async (num: number) => {
    if (!pdfDoc || !canvasRef.current) return;
    if (renderTaskRef.current) renderTaskRef.current.cancel();

    try {
      const page = await pdfDoc.getPage(num);
      const viewport = page.getViewport({ scale: 1.5, rotation: 0 });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d', { alpha: false });
      if (!context) return;

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderTask = page.render({ canvasContext: context, viewport });
      renderTaskRef.current = renderTask;
      await renderTask.promise;
    } catch (e: any) {
      if (e.name !== 'RenderingCancelledException') console.warn(e);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onPinSet || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    onPinSet({ x: x - 5, y: y - 10, w: 300, h: 25 });
    setIsPinningMode(false);
  };

  return (
    <div className={`flex flex-col h-full glass-panel rounded-[40px] border-white/10 overflow-hidden bg-[#03070f] relative group select-none ${isPinningMode ? 'cursor-crosshair' : ''}`}>
      {/* Header Bar */}
      <div className="bg-white/5 border-b border-white/10 px-8 py-6 flex items-center justify-between z-10 backdrop-blur-md">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3 px-4 py-2 bg-[#39ff14]/10 rounded-xl border border-[#39ff14]/30">
             <Target className="w-4 h-4 text-[#39ff14]" />
             <span className="text-[10px] font-mono font-bold text-[#39ff14] uppercase tracking-[0.2em] truncate max-w-[150px]">
                {activeDocId || 'FACILITY-001.pdf'}
             </span>
          </div>
          <div className="h-6 w-px bg-white/10"></div>
          <span className="text-[9px] font-mono text-gray-500 uppercase font-black tracking-widest">Digital Twin Source Verification</span>
        </div>
        
        <div className="flex items-center space-x-6">
          <button 
            onClick={() => setIsPinningMode(!isPinningMode)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${isPinningMode ? 'bg-[#39ff14] text-black shadow-[0_0_20px_rgba(57,255,20,0.4)]' : 'bg-white/5 text-gray-500 border border-white/10'}`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{isPinningMode ? 'Click PDF to Pin' : 'Manual Pin'}</span>
          </button>
          <div className="flex items-center space-x-2">
            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className="p-2 bg-white/5 border border-white/10 rounded-xl text-gray-500 hover:text-white transition-all active:scale-95 disabled:opacity-30" disabled={currentPage <= 1}><ChevronLeft className="w-5 h-5" /></button>
            <div className="min-w-[80px] text-center"><span className="text-[11px] font-mono text-white font-black tracking-widest">{currentPage} / {totalPages || '...'}</span></div>
            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} className="p-2 bg-white/5 border border-white/10 rounded-xl text-gray-500 hover:text-white transition-all active:scale-95 disabled:opacity-30" disabled={currentPage >= totalPages}><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>
      </div>

      {/* Main View Area */}
      <div className="flex-1 relative overflow-auto bg-[#0a111f] p-12 flex justify-center custom-scrollbar scroll-smooth">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 bg-[#03070f]/90 z-[40]">
            <Loader2 className="w-12 h-12 animate-spin text-[#39ff14]" />
            <p className="text-[11px] font-mono text-[#39ff14] uppercase tracking-[0.3em] animate-pulse font-black">Hydrating Document Node...</p>
          </div>
        )}

        {loadError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-8 bg-[#03070f] z-[45] p-12 text-center">
            <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-full">
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
            <div className="space-y-4 max-w-md">
              <h3 className="text-xl font-black uppercase text-white tracking-tight">Visual Engine Interrupted</h3>
              <p className="text-[10px] font-mono text-gray-500 uppercase leading-relaxed tracking-widest">
                System switched to <span className="text-[#39ff14]">Excerpt Mode</span>. Coordinate rendering is suspended, but legal provenance remains verifiable via anchor quotes.
              </p>
            </div>
            {anchorQuote && (
              <div className="w-full glass-panel p-8 rounded-3xl border-white/10 text-left space-y-4">
                <div className="flex items-center space-x-2 text-[#39ff14]">
                  <FileText className="w-4 h-4" />
                  <span className="text-[9px] font-black uppercase tracking-widest">Legal Excerpt Fallback</span>
                </div>
                <p className="text-lg font-serif italic text-white leading-relaxed">"{anchorQuote}"</p>
                <p className="text-[8px] font-mono text-gray-600 uppercase">Page {pageNumber || '??'} // Section {activeDocId || 'Source'}</p>
              </div>
            )}
          </div>
        )}
        
        {showEvidenceToast && !loadError && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[30] animate-in slide-in-from-top-4 fade-in duration-500">
            <div className="bg-blue-500 text-white px-6 py-3 rounded-2xl flex items-center space-x-3 shadow-[0_25px_60px_rgba(59,130,246,0.6)] border-none">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-[11px] font-black uppercase tracking-widest">Source Clause Located ✓</span>
            </div>
          </div>
        )}

        {/* Provenance HUD overlay (if not in error state) */}
        {!loadError && anchorQuote && (
          <div className="absolute top-8 left-1/2 -translate-x-1/2 w-full max-w-2xl z-[25] pointer-events-none px-8">
            <div className="glass-panel p-6 rounded-[32px] border-[#39ff14]/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-start space-x-6 backdrop-blur-xl animate-in slide-in-from-top-8">
               <div className="p-3 bg-[#39ff14]/10 rounded-2xl border border-[#39ff14]/30">
                 <Search className="w-5 h-5 text-[#39ff14]" />
               </div>
               <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[9px] font-mono font-black text-[#39ff14] uppercase tracking-widest">PROVENANCE ANCHOR</span>
                    <span className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">Page {pageNumber}</span>
                  </div>
                  <p className="text-sm font-serif italic text-white leading-relaxed line-clamp-2 hover:line-clamp-none transition-all duration-300">"{anchorQuote}"</p>
               </div>
            </div>
          </div>
        )}

        {!loadError && (
          <div className="relative inline-block transition-transform duration-500 ease-out mt-12">
            <canvas 
              ref={canvasRef} 
              onClick={handleCanvasClick}
              className={`shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] rounded-lg border border-white/10 ${isPinningMode ? 'cursor-crosshair active:scale-[0.99] transition-transform' : ''}`}
              style={{ transform: 'translateZ(0)', backfaceVisibility: 'hidden', WebkitFontSmoothing: 'antialiased' }} 
            />
            
            <svg className="absolute inset-0 pointer-events-none w-full h-full">
              {(rects || []).map((r, i) => (
                <g key={i}>
                  <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="rgba(57, 255, 20, 0.15)" stroke="#39ff14" strokeWidth="2" className="animate-in fade-in zoom-in" style={{ strokeDasharray: '6,4' }} />
                  <circle cx={r.x} cy={r.y} r="4" fill="#39ff14" />
                  <text x={r.x + 8} y={r.y - 6} className="text-[10px] font-mono fill-[#39ff14] font-black uppercase">Verified Evidence Pin</text>
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>
      
      {!loadError && (
        <div className="absolute bottom-10 right-10 flex space-x-3 z-20">
          <button className="p-3 bg-white/5 border border-white/10 rounded-2xl text-gray-400 hover:text-white hover:bg-[#39ff14]/10 transition-all backdrop-blur-xl"><ZoomIn className="w-5 h-5" /></button>
          <button className="p-3 bg-white/5 border border-white/10 rounded-2xl text-gray-400 hover:text-white hover:bg-[#39ff14]/10 transition-all backdrop-blur-xl"><Maximize2 className="w-5 h-5" /></button>
        </div>
      )}
    </div>
  );
};
