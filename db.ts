import { createClient } from '@supabase/supabase-js';
import Dexie from 'dexie';
import type { Table } from 'dexie';
import { LoanPassport, AuditEvent, Exception } from './types';

// Safe environment variable access for browser prototypes
const getEnv = (key: string): string => {
  try {
    const env = (typeof process !== 'undefined' && process.env) ? process.env : (window as any).process?.env;
    return env?.[key] || '';
  } catch {
    return '';
  }
};

const supabaseUrl = getEnv('SUPABASE_URL');
const supabaseKey = getEnv('SUPABASE_ANON_KEY');

export const supabase = (supabaseUrl && supabaseUrl.startsWith('http')) 
  ? createClient(supabaseUrl, supabaseKey) 
  : null;

export class HelixDatabase extends Dexie {
  passports!: Table<LoanPassport>;
  auditLog!: Table<AuditEvent>;
  exceptions!: Table<Exception>;

  constructor() {
    super('HelixInstitutionalDB');
    
    // Explicit schema definition
    (this as any).version(5).stores({
      passports: '++id, passport_meta.passport_id, passport_meta.status, tenant_id',
      auditLog: 'event_id, passport_id, timestamp, actor',
      exceptions: 'exception_id, status, severity'
    });
  }

  async syncToCloud(passportId: string) {
    if (!supabase) return;
    try {
      const local = await this.passports.where('passport_meta.passport_id').equals(passportId).first();
      if (!local) return;

      const { error } = await supabase
        .from('versions')
        .insert({
          passport_id: passportId,
          version_num: local.passport_meta.version,
          data: local
        });
      
      if (error) console.error("Cloud Sync Error:", error);
    } catch (err) {
      console.warn("Cloud Sync Failed", err);
    }
  }
}

// Global instance with safe initialization
export const db = new HelixDatabase();
// Fix: Use type assertion for the 'on' method as Dexie inheritance types are not correctly recognized.
(db as any).on('ready', () => console.log('Helix Institutional DB Ready'));
// Fix: Removed 'error' event listener as Dexie instances do not support this specific event string.
// Error handling is managed during database operations (e.g., db.open().catch(...)) 
// in the components where they are used.