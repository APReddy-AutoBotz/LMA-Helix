
import React, { useState, useEffect, useCallback } from 'react';
import { MintView } from './components/MintView.tsx';
import { MonitorView } from './components/MonitorView.tsx';
import { ESGView } from './components/ESGView.tsx';
import { SummaryView } from './components/SummaryView.tsx';
import { Layout } from './components/Layout.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { ExceptionDashboard } from './components/ExceptionDashboard.tsx';
import { DDPackGenerator } from './components/DDPackGenerator.tsx';
import { PortfolioView } from './components/PortfolioView.tsx';
import { OperationsView } from './components/OperationsView.tsx';
import { IntegrationsView } from './components/IntegrationsView.tsx';
import { CommandCenter } from './components/CommandCenter.tsx';
import { BusinessValueDashboard } from './components/BusinessValueDashboard.tsx';
import { db, supabase } from './db.ts';
import { ShieldCheck, ShieldAlert, Sparkles } from 'lucide-react';
import {
  UserRole, LoanPassport, AuditEvent, Exception,
  WorkflowStage, FieldReview, ConfidenceLevel,
  PassportVersion
} from './types.ts';

const createInitialField = (key: string, clause: string, page: number, quote: string, value: string, confidence: ConfidenceLevel): FieldReview => ({
  fieldKey: key,
  value: value,
  confidenceLevel: confidence,
  confidenceScore: confidence === 'HIGH' ? 0.98 : confidence === 'MED' ? 0.76 : 0.42,
  evidence: {
    docId: "FACILITY-001.pdf",
    clauseRef: clause,
    anchorQuote: quote,
    page: page,
    rects: [{ x: 50, y: 150 + (page * 20), w: 350, h: 30 }]
  },
  legal: { status: "PENDING" },
  risk: { status: "PENDING" }
});

const SCENARIOS = {
  SCENARIO_A: {
    id: 'ACME-STDRD',
    name: 'Acme Solar (Standard)',
    borrower: 'Acme Solar Ltd',
    amount: '$500,000,000',
    margin: '2.50%',
    leverage: '4.00:1',
    esgDetected: false,
    score: 0,
    stage: 'amendment_review' as WorkflowStage,
    docPath: '/assets/docs/Acme_Solar_Facility.pdf',
    covenants: [
      {
        covenant_id: 'COV-LEV-001',
        name: 'Gross Leverage',
        formula: 'Total Debt / EBITDA',
        threshold_value: 4.00,
        threshold_display: '4.00:1',
        comparator: '<=' as const,
        test_frequency: 'Quarterly',
        clause_ref: '21.1',
        status_latest: 'Compliant' as const,
        history: [
          { test_date: '2024-Q3', inputs: { debt: 1200000000, ebitda: 400000000 }, computed_value: 3.00, status: 'Compliant' as const, received_at: '2024-10-15T10:00:00Z', source: 'Manual' },
          { test_date: '2024-Q4', inputs: { debt: 1300000000, ebitda: 410000000 }, computed_value: 3.17, status: 'Compliant' as const, received_at: '2025-01-15T10:00:00Z', source: 'Manual' }
        ]
      }
    ]
  },
  SCENARIO_B: {
    id: 'HELIOS-SLL',
    name: 'Helios Wind (Greener Lending)',
    borrower: 'Helios Wind Farm PLC',
    amount: '$125,000,000',
    margin: 'SONIA + 3.25%',
    leverage: '3.50:1',
    esgDetected: true,
    score: 84,
    stage: 'legal_review' as WorkflowStage,
    docPath: '/assets/docs/Helios_Wind_SLL.pdf',
    covenants: [
      {
        covenant_id: 'COV-LEV-002',
        name: 'Corporate Leverage',
        formula: 'Net Debt / EBITDA',
        threshold_value: 3.50,
        threshold_display: '3.50:1',
        comparator: '<=' as const,
        test_frequency: 'Quarterly',
        clause_ref: '18.4',
        status_latest: 'Compliant' as const,
        history: [
          { test_date: '2024-Q3', inputs: { debt: 300000000, ebitda: 120000000 }, computed_value: 2.50, status: 'Compliant' as const, received_at: '2024-10-15T10:00:00Z', source: 'Manual' },
          { test_date: '2024-Q4', inputs: { debt: 320000000, ebitda: 115000000 }, computed_value: 2.78, status: 'Compliant' as const, received_at: '2025-01-15T10:00:00Z', source: 'Manual' }
        ]
      },
      {
        covenant_id: 'COV-ESG-001',
        name: 'Carbon Intensity Reduction',
        formula: 'tCO2e/MWh',
        threshold_value: 95,
        threshold_display: '95 tCO2e/MWh',
        comparator: '<=' as const,
        test_frequency: 'Annual',
        clause_ref: 'Sch 9',
        status_latest: 'Compliant' as const,
        history: [
          { test_date: '2024-FY', inputs: { score: 94 }, computed_value: 94, status: 'Compliant' as const, received_at: '2025-01-01T10:00:00Z', source: 'Audit' }
        ]
      }
    ]
  },
  SCENARIO_C: {
    id: 'TITAN-BREACH',
    name: 'Titan Infra (Risk/Compliance)',
    borrower: 'Titan Infra Group',
    amount: '$850,000,000',
    margin: '4.75%',
    leverage: '5.50:1',
    esgDetected: false,
    score: 0,
    stage: 'monitoring' as WorkflowStage,
    docPath: '/assets/docs/Titan_Infra_Facility.pdf',
    covenants: [
      {
        covenant_id: 'COV-LEV-003',
        name: 'Leverage Ratio',
        formula: 'Total Debt / EBITDA',
        threshold_value: 4.00,
        threshold_display: '4.00:1',
        comparator: '<=' as const,
        test_frequency: 'Quarterly',
        clause_ref: '21.1',
        status_latest: 'Breach' as const,
        history: [
          { test_date: '2024-Q3', inputs: { debt: 2800000000, ebitda: 800000000 }, computed_value: 3.50, status: 'Compliant' as const, received_at: '2024-10-15T10:00:00Z', source: 'Manual' },
          { test_date: '2024-Q4', inputs: { debt: 3800000000, ebitda: 720000000 }, computed_value: 5.28, status: 'Breach' as const, received_at: '2025-01-15T10:00:00Z', source: 'Manual' }
        ]
      }
    ]
  }
};

const INITIAL_PASSPORT: LoanPassport = {
  tenant_id: "TENANT-ALFA-01",
  passport_meta: {
    passport_id: "HX-DEFAULT",
    version: "v1.0",
    minted_at: null,
    status: "draft",
    history: [],
    source_document: {
      sha256_hash: "7e5e3b5e4c6e9f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5"
    },
    disclaimer: "Operational data for information purposes only.",
    stage: 'draft'
  },
  required_fields: {
    borrower: createInitialField(
      "borrower",
      "1.1",
      1,
      "“Borrower” means Acme Solar Ltd, a limited liability company incorporated in England...",
      "Acme Solar Ltd",
      "HIGH"
    ),
    total_commitments: createInitialField(
      "total_commitments",
      "2.1",
      4,
      "The Lenders agree to make available a term loan facility in an aggregate amount equal to the Total Commitments ($500,000,000).",
      "$500,000,000",
      "HIGH"
    ),
    interest_margin: createInitialField(
      "interest_margin",
      "8.1",
      12,
      "“Margin” means 2.50 per cent. per annum, subject to the adjustments set out in Clause 8.2.",
      "2.50%",
      "HIGH"
    ),
    leverage_covenant: createInitialField(
      "leverage_covenant",
      "21.4",
      28,
      "The Borrower shall ensure that Leverage in respect of any Relevant Period shall not exceed 4.00:1.",
      "4.00:1",
      "LOW"
    ),
  },
  covenants: [],
  exceptions: [
    {
      exception_id: "EX-001",
      stage: "extract",
      severity: "high",
      code: "DATA_CONFLICT",
      message: "Borrower name 'Acme Solar Ltd' contradicts Company Registry record 'ACME SOLAR PLC'.",
      affected_fields: ["borrower"],
      suggested_fix: "Check latest amendment for corporate conversion.",
      status: "open",
      created_at: new Date().toISOString()
    }
  ],
  esg_sll: {
    detected: false,
    mode: "none",
    kpis: [],
    verification: { required: false },
    pricing_adjustment: {
      margin_step_bps: 0,
      before_margin_display: "2.50%",
      after_margin_display: "2.50%",
      effective_from: new Date().toISOString()
    }
  }
};

const App: React.FC = () => {
  const [isLaunched, setIsLaunched] = useState(false);
  const [currentStep, setCurrentStep] = useState<string>('command-center');
  const [currentRole, setCurrentRole] = useState<UserRole>('Operations Analyst');
  const [passports, setPassports] = useState<Record<string, LoanPassport>>({ "HX-DEFAULT": INITIAL_PASSPORT });
  const [activeId, setActiveId] = useState<string>("HX-DEFAULT");
  const [activeVersionId, setActiveVersionId] = useState<string | null>(null);
  const [activeScenario, setActiveScenario] = useState<keyof typeof SCENARIOS>('SCENARIO_A');
  const [auditLog, setAuditLog] = useState<AuditEvent[]>([]);

  const passport = passports[activeId] || INITIAL_PASSPORT;
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSafeMode, setIsSafeMode] = useState(localStorage.getItem('HELIX_SAFE_MODE') === 'true');

  useEffect(() => {
    const handleConnectivityChange = () => {
      const online = navigator.onLine;
      setIsOnline(online);
      if (online) handleSyncQueue();
    };
    window.addEventListener('online', handleConnectivityChange);
    window.addEventListener('offline', handleConnectivityChange);
    return () => {
      window.removeEventListener('online', handleConnectivityChange);
      window.removeEventListener('offline', handleConnectivityChange);
    };
  }, []);

  const handleSyncQueue = async () => {
    if (isSafeMode) return;
    try {
      const unsynced = await db.auditLog.where('syncStatus').equals('queued').toArray();
      if (unsynced.length === 0) return;

      for (const event of unsynced) {
        if (supabase) {
          const { error } = await supabase.from('audit_events').insert(event);
          if (!error) {
            await db.auditLog.update(event.event_id, { syncStatus: 'synced' });
            setAuditLog(prev => prev.map(e => e.event_id === event.event_id ? { ...e, syncStatus: 'synced' } : e));
          }
        } else {
          await new Promise(r => setTimeout(r, 200));
          await db.auditLog.update(event.event_id, { syncStatus: 'synced' });
          setAuditLog(prev => prev.map(e => e.event_id === event.event_id ? { ...e, syncStatus: 'synced' } : e));
        }
      }
    } catch (err) {
      console.warn("Queue sync partial failure", err);
    }
  };

  const navigate = useCallback((step: string, dealId?: string) => {
    const targetStep = step.toLowerCase();
    window.location.hash = targetStep;
    setCurrentStep(targetStep);
    if (dealId) {
      setActiveId(dealId);
      setActiveVersionId(null);
    }
    if (!isLaunched) setIsLaunched(true);
  }, [isLaunched]);

  useEffect(() => {
    const syncStateWithHash = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (hash) {
        setCurrentStep(hash);
        setIsLaunched(true);
      }
    };
    syncStateWithHash();
    window.addEventListener('hashchange', syncStateWithHash);
    return () => window.removeEventListener('hashchange', syncStateWithHash);
  }, []);

  useEffect(() => {
    const restore = async () => {
      try {
        if (!(db as any).isOpen()) await (db as any).open();

        const savedPassports = await db.passports.toArray();
        const savedAudit = await db.auditLog.orderBy('timestamp').reverse().toArray();

        if (savedPassports && savedPassports.length > 0) {
          setPassports(prev => ({
            ...prev,
            ...savedPassports.reduce((acc, p) => ({ ...acc, [p.passport_meta.passport_id]: p }), {})
          }));
        } else {
          // Auto-seed if database is fresh
          await db.passports.put(INITIAL_PASSPORT);
        }

        if (savedAudit && savedAudit.length > 0) {
          setAuditLog(savedAudit);
        }
      } catch (err) {
        console.error("Persistence Restoration Failure. Falling back to local state.", err);
      }
    };
    restore();
  }, []);

  const handleScenarioChange = async (scenarioKey: keyof typeof SCENARIOS) => {
    setActiveScenario(scenarioKey);
    const scenario = SCENARIOS[scenarioKey];

    // 1. Update data IMMEDIATELY for instant UI feedback
    const basePassport = passports[activeId] || INITIAL_PASSPORT;
    const updatedPassport: LoanPassport = {
      ...basePassport,
      passport_meta: {
        ...basePassport.passport_meta,
        passport_id: scenario.id,
        stage: scenario.stage,
      },
      required_fields: {
        ...basePassport.required_fields,
        borrower: {
          ...basePassport.required_fields.borrower,
          value: scenario.borrower,
          evidence: {
            ...basePassport.required_fields.borrower.evidence,
            anchorQuote: `“Borrower” means ${scenario.borrower}, a limited liability company incorporated in England...`
          }
        },
        total_commitments: {
          ...basePassport.required_fields.total_commitments,
          value: scenario.amount,
          evidence: {
            ...basePassport.required_fields.total_commitments.evidence,
            anchorQuote: `The Lenders agree to make available a term loan facility in an aggregate amount equal to the Total Commitments (${scenario.amount}).`
          }
        },
        interest_margin: {
          ...basePassport.required_fields.interest_margin,
          value: scenario.margin,
          evidence: {
            ...basePassport.required_fields.interest_margin.evidence,
            anchorQuote: `“Margin” means ${scenario.margin} per annum, subject to the adjustments set out in Clause 8.2.`
          }
        },
        leverage_covenant: {
          ...basePassport.required_fields.leverage_covenant,
          value: scenario.leverage,
          evidence: {
            ...basePassport.required_fields.leverage_covenant.evidence,
            anchorQuote: `The Borrower shall ensure that Leverage in respect of any Relevant Period shall not exceed ${scenario.leverage}.`
          }
        }
      },
      esg_sll: {
        ...basePassport.esg_sll,
        detected: scenario.esgDetected,
        score: scenario.score || 0,
        mode: scenario.esgDetected ? 'simulated' : 'none',
        kpis: scenario.esgDetected ? [
          {
            kpi_id: "KPI-CARB",
            name: "Carbon Intensity",
            baseline: "100.0",
            target: "95.0",
            unit: "tCO2e/MWh",
            test_date: "2024-12-31",
            current_value: "94.0 tCO2e/MWh",
            delta_vs_baseline: "-6.0%",
            status: "TARGET MET",
            evidence: {
              clauseRef: "Schedule 9, Part 2",
              page: 54,
              quote: "The Borrower shall ensure Carbon Intensity does not exceed 95 tCO2e/MWh..."
            }
          }
        ] : [],
        ratchets: scenario.esgDetected ? [
          { date: "2024-01-01", adjustment_bps: 0, reason: "Baseline Set", status: "APPLIED" },
          { date: "2025-01-01", adjustment_bps: -5, reason: "Carbon Target Met", status: "APPLIED" },
        ] : [],
        verification: {
          required: scenario.esgDetected,
          artifact: scenario.esgDetected ? {
            type: "Auditor Assurance",
            filename: "assurance_note_kpmg.pdf",
            verifier: "KPMG Global",
            uploaded_at: new Date().toISOString()
          } : undefined
        },
        pricing_adjustment: {
          margin_step_bps: scenario.esgDetected ? -5 : 0,
          before_margin_display: scenario.margin,
          after_margin_display: scenario.esgDetected ? "SONIA + 3.20%" : scenario.margin,
          effective_from: new Date().toISOString()
        }
      },
      covenants: scenario.covenants || []
    };

    setPassport(updatedPassport);
    setActiveId(scenario.id);
    addAuditLog({ action: 'SCENARIO_SWITCH', notes: `System reconfigured for ${scenario.name}.` });

    // 2. Load the corresponding PDF in the background
    try {
      const response = await fetch(scenario.docPath);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        const fileData = reader.result as string;
        setPassports(prev => {
          const current = prev[scenario.id];
          if (!current) return prev;
          return {
            ...prev,
            [scenario.id]: {
              ...current,
              passport_meta: {
                ...current.passport_meta,
                source_document: {
                  ...current.passport_meta.source_document,
                  filename: scenario.docPath.split('/').pop() || 'document.pdf',
                  file_data: fileData
                }
              }
            }
          };
        });
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      console.error("Scenario PDF Load Failure", err);
    }
  };

  const setPassport = async (updated: LoanPassport) => {
    const pid = updated.passport_meta.passport_id;
    setPassports(prev => ({ ...prev, [pid]: updated }));
    try {
      await db.passports.put(updated);
    } catch (err) {
      console.warn("Local Persistence Failed", err);
    }
  };

  const handleFileIngest = (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const data = e.target?.result as string;

      const scenario = SCENARIOS[activeScenario];

      const updatedPassport: LoanPassport = {
        ...passport,
        passport_meta: {
          ...passport.passport_meta,
          passport_id: scenario.id,
          stage: scenario.stage,
          source_document: {
            ...passport.passport_meta.source_document,
            filename: file.name,
            file_data: data
          }
        },
        required_fields: {
          ...passport.required_fields,
          borrower: { ...passport.required_fields.borrower, value: scenario.borrower },
          total_commitments: { ...passport.required_fields.total_commitments, value: scenario.amount },
          interest_margin: { ...passport.required_fields.interest_margin, value: scenario.margin },
          leverage_covenant: { ...passport.required_fields.leverage_covenant, value: scenario.leverage }
        },
        esg_sll: {
          ...passport.esg_sll,
          detected: scenario.esgDetected,
          score: scenario.score || 0,
          mode: scenario.esgDetected ? 'simulated' : 'none',
          kpis: scenario.esgDetected ? [
            {
              kpi_id: "KPI-CARB",
              name: "Carbon Intensity",
              baseline: "100.0",
              target: "95.0",
              unit: "tCO2e/MWh",
              test_date: "2024-12-31",
              current_value: "94.0 tCO2e/MWh",
              delta_vs_baseline: "-6.0%",
              status: "TARGET MET",
              evidence: {
                clauseRef: "Schedule 9, Part 2",
                page: 54,
                quote: "The Borrower shall ensure Carbon Intensity does not exceed 95 tCO2e/MWh..."
              }
            }
          ] : [],
          ratchets: scenario.esgDetected ? [
            { date: "2024-01-01", adjustment_bps: 0, reason: "Baseline Set", status: "APPLIED" },
            { date: "2025-01-01", adjustment_bps: -5, reason: "Carbon Target Met", status: "APPLIED" },
          ] : [],
          verification: {
            required: scenario.esgDetected,
            artifact: scenario.esgDetected ? {
              type: "Auditor Assurance",
              filename: "assurance_note_kpmg.pdf",
              verifier: "KPMG Global",
              uploaded_at: new Date().toISOString()
            } : undefined
          },
          pricing_adjustment: {
            margin_step_bps: scenario.esgDetected ? -5 : 0,
            before_margin_display: scenario.margin,
            after_margin_display: scenario.esgDetected ? "SONIA + 3.20%" : scenario.margin,
            effective_from: new Date().toISOString()
          }
        },
        covenants: scenario.covenants || []
      };
      await setPassport(updatedPassport);
      setActiveId(scenario.id);
      addAuditLog({ action: 'DOC_INGEST', notes: `Ingested source artifact for Scenario: ${scenario.name}` });
    };
    reader.readAsDataURL(file);
  };

  const addAuditLog = async (event: Omit<AuditEvent, 'event_id' | 'timestamp' | 'actor' | 'tenant_id' | 'passport_id' | 'version'> & { passport_id?: string; version?: string }) => {
    try {
      const newEvent: AuditEvent = {
        passport_id: passport.passport_meta.passport_id,
        version: passport.passport_meta.version,
        ...event,
        event_id: `EVT-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        tenant_id: passport.tenant_id,
        timestamp: new Date().toISOString(),
        actor: currentRole,
        syncStatus: (navigator.onLine && !isSafeMode) ? 'synced' : 'queued'
      };

      setAuditLog(prev => [newEvent, ...prev]);
      await db.auditLog.add(newEvent);

      if (navigator.onLine && !isSafeMode && supabase) {
        const { error: supabaseError } = await supabase.from('audit_events').insert(newEvent);
        if (supabaseError) {
          await db.auditLog.update(newEvent.event_id, { syncStatus: 'queued' });
          setAuditLog(prev => prev.map(e => e.event_id === newEvent.event_id ? { ...e, syncStatus: 'queued' } : e));
        }
      }
    } catch (err) {
      console.warn("Audit Logging Error", err);
    }
  };

  const onRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    addAuditLog({ action: 'ROLE_CHANGE', notes: `Perspective switched to ${role}` });
  };

  const handleDeepLink = (dealId: string, step: string, stage: WorkflowStage) => {
    try {
      // Auto-apply scenario data if it's a known demo ID
      if (dealId === 'HELIOS-SLL') {
        handleScenarioChange('SCENARIO_B');
      } else if (dealId === 'TITAN-BREACH') {
        handleScenarioChange('SCENARIO_C');
      } else if (dealId === 'HX-DEFAULT' || dealId === 'ACME-STDRD') {
        handleScenarioChange('SCENARIO_A');
      }

      // Ensure the passport has the correct stage for the view we are jumping into
      setPassports(prev => {
        const p = prev[dealId];
        if (p) {
          return {
            ...prev,
            [dealId]: {
              ...p,
              passport_meta: { ...p.passport_meta, stage }
            }
          };
        }
        return prev;
      });

      navigate(step, dealId);
    } catch (err) {
      console.error("Critical Redirection Failure", err);
    }
  };

  const clearSafeMode = () => {
    localStorage.removeItem('HELIX_SAFE_MODE');
    setIsSafeMode(false);
    window.location.reload();
  };

  return (
    <>
      {!isLaunched && (
        <LandingPage
          isVisible={true}
          onLaunch={() => navigate('command-center')}
          onViewSample={() => handleDeepLink('HX-DEFAULT', 'summary', 'monitoring')}
        />
      )}

      {isLaunched && (
        <div className="animate-in fade-in duration-1000 min-h-screen">
          {isSafeMode && (
            <div className="fixed top-0 left-0 w-full h-1 bg-[#39ff14]/30 z-[9999] overflow-hidden">
              <div className="h-full bg-[#39ff14] w-1/3 animate-[scanline_2s_infinite]" style={{ boxShadow: '0 0 10px #39ff14' }}></div>
            </div>
          )}

          <Layout
            currentStep={currentStep}
            onNavigate={navigate}
            onHomeClick={() => setIsLaunched(false)}
            auditLog={auditLog}
            passport={passport}
            currentRole={currentRole}
            onRoleChange={onRoleChange}
            onAudit={addAuditLog}
          >
            {isSafeMode && (
              <div className="mb-6 flex items-center justify-between bg-[#39ff14]/10 border border-[#39ff14]/30 px-6 py-3 rounded-2xl animate-in slide-in-from-top-2">
                <div className="flex items-center space-x-3 text-[#39ff14]">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Safe Mode Active • Deterministic AI Enabled</span>
                </div>
                <button onClick={clearSafeMode} className="text-[9px] font-mono text-gray-500 hover:text-white uppercase font-bold underline">Exit Safe Mode</button>
              </div>
            )}

            {currentStep === 'command-center' && <CommandCenter onAction={handleDeepLink} demoMode={true} setDemoMode={() => { }} currentRole={currentRole} />}
            {currentStep === 'portfolio' && <PortfolioView passport={passport} onSelectDeal={(id) => navigate(currentStep, id)} activeId={activeId} />}
            {currentStep === 'operations' && <OperationsView onNavigate={navigate} />}
            {currentStep === 'mint' && (
              <MintView
                passport={passport}
                setPassport={setPassport}
                onAudit={addAuditLog}
                onMintSuccess={() => navigate('command-center')}
                onAddException={(ex) => setPassport({ ...passport, exceptions: [...passport.exceptions, ex] })}
                currentRole={currentRole}
                onNavigate={navigate}
                onFileIngest={handleFileIngest}
                activeScenario={activeScenario}
                onScenarioChange={handleScenarioChange}
              />
            )}
            {currentStep === 'monitor' && <MonitorView passport={passport} setPassport={setPassport} onAudit={addAuditLog} onNavigate={navigate} />}
            {currentStep === 'esg' && <ESGView passport={passport} setPassport={setPassport} onAudit={addAuditLog} onNavigate={navigate} />}
            {currentStep === 'summary' && <SummaryView passport={passport} auditLog={auditLog} activeVersionId={activeVersionId} onVersionSelect={setActiveVersionId} />}
            {currentStep === 'impact' && <BusinessValueDashboard />}
            {currentStep === 'exceptions' && <ExceptionDashboard passport={passport} setPassport={setPassport} onAudit={addAuditLog} />}
            {currentStep === 'integrations' && <IntegrationsView />}
            {currentStep === 'ddpack' && <DDPackGenerator passport={passport} versionId={activeVersionId || passport.passport_meta.version} history={passport.passport_meta.history} auditLog={auditLog} currentRole={currentRole} onClose={() => navigate('summary')} />}
          </Layout>
        </div>
      )}
    </>
  );
};

export default App;
