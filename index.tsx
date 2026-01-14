
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

console.log("LMA Helix: Initializing boot sequence...");

// --- GLOBAL RECOVERY HANDLERS ---
// Attached to window to be accessible from raw HTML fallback strings
(window as any).helixRecovery = {
  reload: () => window.location.reload(),
  enableSafeMode: () => {
    localStorage.setItem('HELIX_SAFE_MODE', 'true');
    window.location.hash = 'command-center';
    window.location.reload();
  },
  clearCache: () => {
    if (confirm("CRITICAL: This will purge all local deals and audit logs. Proceed?")) {
      localStorage.clear();
      indexedDB.deleteDatabase('HelixInstitutionalDB');
      window.location.href = window.location.origin;
    }
  }
};

const rootElement = document.getElementById('root');

const renderRecoveryConsole = (error?: any) => {
  if (!rootElement) return;
  rootElement.innerHTML = `
    <div style="height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; background:#03070f; color:#ff4d4d; font-family:monospace; padding: 20px; text-align:center;">
      <div style="border:1px solid #ff4d4d; padding:40px; border-radius:32px; background:rgba(255,77,77,0.05); max-width: 600px; box-shadow: 0 0 100px rgba(255,77,77,0.1); border-style: double;">
        <div style="font-weight:900; font-size: 28px; margin-bottom:10px; letter-spacing: 2px;">[SYSTEM_HALT]</div>
        <div style="font-size: 10px; color: #888; text-transform: uppercase; margin-bottom: 30px; letter-spacing: 3px;">Module Ingestion Interrupted</div>
        
        <div style="background: rgba(0,0,0,0.4); padding: 20px; border-radius: 16px; margin-bottom: 30px; text-align: left; border: 1px solid rgba(255,77,77,0.2);">
          <div style="color: #ff8080; font-size: 11px; margin-bottom: 8px; font-weight: bold;">DIAGNOSTIC_TRACE:</div>
          <div style="color: #666; font-size: 10px; line-height: 1.5; overflow: auto; max-height: 120px;">
            ${error instanceof Error ? error.message : String(error || "BOOT_TIMEOUT: Interaction with hydration node timed out.")}
          </div>
        </div>

        <div style="display:grid; grid-template-cols: 1fr; gap: 12px;">
          <button onclick="window.helixRecovery.reload()" style="background:#ff4d4d; color:white; border:none; padding:16px; border-radius:12px; font-weight:bold; cursor:pointer; text-transform:uppercase; font-size:11px; letter-spacing: 1px;">Reload Terminal</button>
          
          <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <button onclick="window.helixRecovery.enableSafeMode()" style="background:rgba(255,255,255,0.05); color:#39ff14; border:1px solid rgba(57,255,20,0.3); padding:14px; border-radius:12px; font-weight:bold; cursor:pointer; text-transform:uppercase; font-size:10px; letter-spacing: 1px;">Safe Mode (Offline)</button>
            <button onclick="window.helixRecovery.clearCache()" style="background:rgba(255,255,255,0.05); color:#888; border:1px solid rgba(255,255,255,0.1); padding:14px; border-radius:12px; font-weight:bold; cursor:pointer; text-transform:uppercase; font-size:10px; letter-spacing: 1px;">Clear Demo Cache</button>
          </div>
        </div>

        <div style="margin-top: 30px; font-size: 9px; color: #444; text-transform: uppercase; letter-spacing: 2px;">
          LMA Helix Enterprise v3.5.0 // Recovery Node 01
        </div>
      </div>
    </div>`;
};

if (rootElement) {
  // If we don't render something within 8 seconds, show recovery
  const bootTimer = setTimeout(() => {
    if (rootElement.innerHTML.trim() === "") {
      console.error("LMA Helix: Boot timeout reached.");
      renderRecoveryConsole();
    }
  }, 8000);

  try {
    const root = createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    clearTimeout(bootTimer);
    console.log("LMA Helix: Identity mounted successfully.");
  } catch (error) {
    clearTimeout(bootTimer);
    console.error("LMA Helix: Critical boot failure:", error);
    renderRecoveryConsole(error);
  }
} else {
  console.error("LMA Helix: Fatal - DOM root not found.");
}
