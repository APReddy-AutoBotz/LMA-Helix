
export type UserRole = 'Legal Reviewer' | 'Operations Analyst' | 'Risk Officer' | 'Portfolio Manager' | 'Security Officer';
export type ReviewerState = "PENDING" | "ACCEPTED" | "NEEDS_FOLLOWUP" | "FLAGGED" | "VERIFIED";
export type WorkflowStage = 'draft' | 'legal_review' | 'risk_verify' | 'minted' | 'monitoring' | 'amendment_review';
export type ConfidenceLevel = 'HIGH' | 'MED' | 'LOW';

export interface FieldReview {
  fieldKey: string;
  value: string;
  normalizedValue?: string;
  confidenceLevel: ConfidenceLevel;
  confidenceScore: number;
  evidence: {
    docId: string;
    clauseRef: string;
    anchorQuote: string;
    page: number;
    rects?: Array<{ x: number; y: number; w: number; h: number }>;
  };
  legal: {
    status: ReviewerState;
    reviewerName?: string;
    reviewedAt?: string;
    note?: string;
  };
  risk: {
    status: ReviewerState;
    reviewerName?: string;
    reviewedAt?: string;
    note?: string;
  };
}

export interface DeltaChange {
  fieldKey: string;
  label: string;
  clauseRef: string;
  beforeValue: string;
  afterValue: string;
  changeType: "MODIFIED" | "ADDED" | "REMOVED";
  impact?: ImpactEstimate;
  requiresReapproval: boolean;
}

export interface ImpactEstimate {
  type: "COST" | "COVENANT" | "REPORTING" | "ESG";
  summaryText: string;
  assumptionsText: string;
  calculationText: string;
}

export interface PassportVersion {
  versionId: string;
  status: "MINTED" | "DRAFT" | "ARCHIVED";
  createdAt: string;
  createdBy: string;
  sourceDocs: { facilityDocId: string; amendmentDocId?: string };
  fields: Record<string, FieldReview>;
  changes?: DeltaChange[];
}

export interface Covenant {
  covenant_id: string;
  name: string;
  formula: string;
  threshold_value: number;
  threshold_display: string;
  comparator: '<=' | '>=';
  test_frequency: string;
  clause_ref: any;
  status_latest: 'Compliant' | 'Watch' | 'Breach';
  history: Array<{
    test_date: string;
    inputs: Record<string, number>;
    computed_value: number;
    status: 'Compliant' | 'Watch' | 'Breach';
    received_at: string;
    source: string;
  }>;
}

export interface Exception {
  exception_id: string;
  stage: "extract" | "validate" | "diff" | "monitor";
  severity: "low" | "med" | "high";
  code: string;
  message: string;
  affected_fields: string[];
  suggested_fix: string;
  status: "open" | "resolved";
  created_at: string;
}

export interface ESGRatchet {
  date: string;
  adjustment_bps: number;
  reason: string;
  status: 'PROJECTED' | 'APPLIED';
}

export interface ESGKPI {
  kpi_id: string;
  name: string;
  baseline: string;
  target: string;
  unit: string;
  test_date: string;
  current_value: string;
  delta_vs_baseline: string;
  status: 'TARGET MET' | 'TARGET MISSED' | 'PENDING';
  evidence?: {
    clauseRef: string;
    page: number;
    quote: string;
  };
}

export interface ESGSLL {
  detected: boolean;
  mode: 'none' | 'simulated' | 'detected';
  score?: number;
  kpis: ESGKPI[];
  ratchets?: ESGRatchet[];
  verification: {
    required: boolean;
    artifact?: {
      type: string;
      filename: string;
      verifier: string;
      uploaded_at: string;
    };
  };
  pricing_adjustment: {
    margin_step_bps: number;
    before_margin_display: string;
    after_margin_display: string;
    effective_from: string;
  };
}

export interface LoanPassport {
  tenant_id: string;
  passport_meta: {
    passport_id: string;
    version: string;
    minted_at: string | null;
    status: "draft" | "reviewed" | "minted";
    history: PassportVersion[];
    source_document: {
      sha256_hash: string;
      filename?: string;
      file_data?: string; // Base64 data for ingestion
    };
    disclaimer?: string;
    stage?: WorkflowStage;
  };
  required_fields: Record<string, FieldReview>;
  covenants: Covenant[];
  exceptions: Exception[];
  esg_sll: ESGSLL;
}

export interface AuditEvent {
  event_id: string;
  passport_id: string;
  tenant_id: string;
  version: string;
  timestamp: string;
  actor: string;
  action: string;
  notes?: string;
  fieldKey?: string;
  oldValue?: string;
  newValue?: string;
  reason?: string;
  syncStatus?: 'queued' | 'synced' | 'failed';
}
