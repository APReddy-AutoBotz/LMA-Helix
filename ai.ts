
import { GoogleGenAI } from "@google/genai";

/**
 * LMA Helix | Gemini SDK Client
 * Resilient implementation with "Safe Mode" for institutional demo reliability.
 */
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const isSafeMode = () => localStorage.getItem('HELIX_SAFE_MODE') === 'true';

// High-fidelity simulation responses for Safe Mode
const MOCK_RESPONSES: Record<string, any> = {
  'Conflict Analysis Agent': {
    conflicts: [
      { deal_id: "HX-CONFLICT-1", issue: "Registry mismatch: Borrower listed as PLC but agreement states LTD.", risk_rating: "HIGH", evidence_source: "Companies House API" },
      { deal_id: "HX-CONFLICT-2", issue: "Facility amount exceeds authorized Board limit identified in v1.0 docs.", risk_rating: "MED", evidence_source: "Institutional Metadata" }
    ]
  },
  'Institutional Loan Auditor': {
    reasoning: "The facility agreement correctly defines the margin at 2.50% in Clause 8.1. No ratchet-induced discrepancies found in cross-check against project Helios history.",
    confidence: "HIGH"
  },
  'System Integration Specialist': {
    mappings: [
      { source: "borrower", target: "BORROWER_LEGAL_ENTITY", transform: "UPPERCASE" },
      { source: "interest_margin", target: "FACILITY_SPREAD_BPS", transform: "TO_BPS" },
      { source: "total_commitments", target: "PRINCIPAL_LIMIT", transform: "PARSE_CURRENCY" }
    ],
    validation_rules: ["BORROWER_MATCH", "LIMIT_CHECK"]
  },
  'Operations Triage Agent': {
    immediate_actions: ["Issue compliance warning", "Notify lead arranger", "Freeze secondary trading"],
    waiver_eligibility: true,
    notice_to_lenders_required: true,
    precedent_search_terms: ["leverage breach 2024", "helios solar covenant"]
  },
  'Legal Reconciler': {
    proposed_value: "HELIOS ENERGY PLC",
    reasoning: "Matching latest corporate conversion filing from June 2024 (precedent found in amendment folder)."
  }
};

export const gemini = {
  /**
   * Generates content with a fallback simulation if in Safe Mode.
   */
  generateContent: async (params: { model: string; contents: any; config?: any }) => {
    if (isSafeMode()) {
      console.log("LMA Helix: AI Simulation Active (Safe Mode)");
      const systemRole = params.config?.systemInstruction || "Default Agent";
      
      // Match mock response based on system instruction content
      const matchedKey = Object.keys(MOCK_RESPONSES).find(key => systemRole.includes(key));
      const mockResult = matchedKey ? MOCK_RESPONSES[matchedKey] : { text: "Simulated response for: " + systemRole };
      
      // Delay to simulate "thinking"
      await new Promise(r => setTimeout(r, 1200));
      
      return {
        text: JSON.stringify(mockResult),
        candidates: [{ content: { parts: [{ text: JSON.stringify(mockResult) }] } }]
      };
    }

    // Direct call to Gemini API
    return await ai.models.generateContent({
      model: params.model,
      contents: params.contents,
      config: params.config
    });
  }
};
