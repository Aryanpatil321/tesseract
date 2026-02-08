/**
 * Supabase client for the Next.js frontend.
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ─── Types matching Supabase schema ─────────────────────────────────────────

export interface UploadedFile {
    id: string;
    filename: string;
    file_type: 'pdf' | 'csv';
    file_size: number;
    extracted_text: string;
    content_preview: string;
    row_count: number;
    columns: string[];
    created_at: string;
    updated_at: string;
}

export interface SupabaseAlert {
    id: string;
    title: string;
    description: string;
    severity: 'critical' | 'warning' | 'info';
    category: string;
    source: string;
    is_read: boolean;
    metadata: Record<string, unknown>;
    created_at: string;
}

export interface DashboardKpis {
    id: string;
    total_revenue: number;
    latest_revenue: number;
    revenue_change: number;
    total_customers: number;
    customer_change: number;
    avg_churn_rate: number;
    avg_deal_size: number;
    revenue_trend: { date: string; value: number }[];
    customer_trend: { date: string; value: number }[];
    computed_at: string;
}

export interface CompanyState {
    id: string;
    company_summary: string;
    goals: string[];
    metrics_summary: string;
    issues: Record<string, unknown>[];
    decisions: Record<string, unknown>[];
    tasks: Record<string, unknown>[];
    timeline: Record<string, unknown>[];
    documents: Record<string, unknown>[];
    last_run: string | null;
}

// ─── Supabase query helpers ─────────────────────────────────────────────────

export const supabaseApi = {
    /** Get all uploaded files */
    getUploadedFiles: async (fileType?: string) => {
        let query = supabase
            .from('uploaded_files')
            .select('*')
            .order('created_at', { ascending: false });
        if (fileType) query = query.eq('file_type', fileType);
        const { data, error } = await query;
        if (error) throw error;
        return data as UploadedFile[];
    },

    /** Get alerts from Supabase */
    getAlerts: async (limit = 50) => {
        const { data, error } = await supabase
            .from('alerts')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(limit);
        if (error) throw error;
        return data as SupabaseAlert[];
    },

    /** Mark alert as read */
    markAlertRead: async (alertId: string) => {
        const { error } = await supabase
            .from('alerts')
            .update({ is_read: true })
            .eq('id', alertId);
        if (error) throw error;
    },

    /** Get dashboard KPIs */
    getDashboardKpis: async () => {
        const { data, error } = await supabase
            .from('dashboard_kpis')
            .select('*')
            .limit(1)
            .single();
        if (error && error.code !== 'PGRST116' && error.code !== 'PGRST205') throw error;
        return (data as DashboardKpis | null) ?? null;
    },

    /** Get company state */
    getCompanyState: async () => {
        const { data, error } = await supabase
            .from('company_state')
            .select('*')
            .limit(1)
            .single();
        if (error && error.code !== 'PGRST116' && error.code !== 'PGRST205') throw error;
        return (data as CompanyState | null) ?? null;
    },

    /** Subscribe to real-time alerts */
    subscribeToAlerts: (callback: (alert: SupabaseAlert) => void) => {
        return supabase
            .channel('alerts-channel')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'alerts' },
                (payload) => callback(payload.new as SupabaseAlert)
            )
            .subscribe();
    },

    /** Subscribe to KPI updates */
    subscribeToKpis: (callback: (kpis: DashboardKpis) => void) => {
        return supabase
            .channel('kpis-channel')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'dashboard_kpis' },
                (payload) => callback(payload.new as DashboardKpis)
            )
            .subscribe();
    },

    /** Subscribe to all dashboard-relevant changes (alerts, kpis, state, files) */
    subscribeToDashboardChanges: (onUpdate: () => void) => {
        const channel = supabase
            .channel('dashboard-realtime')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, onUpdate)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'dashboard_kpis' }, onUpdate)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'company_state' }, onUpdate)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'uploaded_files' }, onUpdate)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'metrics_data' }, onUpdate)
            .subscribe();
        return channel;
    },

    /** Unsubscribe from a channel */
    unsubscribe: (channel: ReturnType<typeof supabase.channel>) => {
        supabase.removeChannel(channel);
    },
};
