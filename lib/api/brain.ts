/**
 * BigBrain API service — all backend calls in one place.
 */

import { api } from './client';
import { ChatMode } from '@/lib/types/chat.types';

// ─── Mode request/response types ────────────────────────────────────────────

export interface ModeRequest {
    idea?: string;
    industry?: string;
    budget?: string;
    timeline?: string;
    scenario?: string;
    question?: string;
    competitor?: string;
}

export interface IdeationResponse {
    feasibility: string;
    risks: string[];
    cost_estimate: string;
    timeline: string;
    recommendations: string[];
}

export interface MonitorResponse {
    metrics_summary: string;
    issues: { description: string; severity: string; source?: string }[];
    recommendations: string[];
}

export interface WeeklyResponse {
    summary: string;
    achievements: string[];
    concerns: string[];
    focus_areas: string[];
    recommendations: string[];
}

export interface TaskItem {
    id: string;
    decision_id?: string;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    status: string;
    estimated_hours?: number;
}

export interface TaskResponse {
    tasks: TaskItem[];
}

export interface SimulationResponse {
    expected_outcome: string;
    risks: string[];
    impact: string;
    confidence: string;
}

export interface GuidanceResponse {
    advice: string;
    reasoning: string;
    next_steps: string[];
    considerations: string[];
}

export interface CompetitorResponse {
    analysis: string;
    competitor_overview: string;
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
    recommendations: string[];
}

export interface CompanyState {
    company_summary: string;
    goals: string[];
    metrics_summary: string;
    issues: Record<string, unknown>[];
    decisions: Record<string, unknown>[];
    tasks: Record<string, unknown>[];
    timeline: Record<string, unknown>[];
    last_run: string | null;
}

export interface StateUpdate {
    company_summary?: string;
    goals?: string[];
    metrics_summary?: string;
    issues?: Record<string, unknown>[];
    decisions?: Record<string, unknown>[];
    tasks?: Record<string, unknown>[];
}

// ─── New types for full E2E ─────────────────────────────────────────────────

export interface MetricsKpis {
    total_revenue: number;
    latest_revenue: number;
    revenue_change: number;
    total_customers: number;
    customer_change: number;
    avg_churn_rate: number;
    avg_deal_size: number;
    revenue_trend: { date: string; value: number }[];
    customer_trend: { date: string; value: number }[];
}

export interface MetricsResponse {
    has_data: boolean;
    rows: Record<string, string>[];
    columns?: string[];
    row_count?: number;
    kpis: MetricsKpis;
}

export interface SavedChatSession {
    id: string;
    title: string;
    mode: string;
    messages: Record<string, unknown>[];
    timestamp: string;
}

export interface UserProfile {
    name: string;
    email: string;
    avatar: string;
    companyName: string;
}

export interface UserSettings {
    notifications_email: boolean;
    notifications_alerts: boolean;
    theme: string;
}

// ─── Frontend mode → backend mode mapping ───────────────────────────────────

const MODE_MAP: Record<ChatMode, string> = {
    'guidance': 'guidance',
    'competitor': 'competitor',
    'weekly-report': 'weekly',
    'task-recommendation': 'task',
    'sales-propagation': 'sales-propagation',
    'simulation': 'simulation',
    'idea-lab': 'ideation',
    'execution': 'task',
};

/**
 * Build the correct payload for each frontend mode given user input.
 */
function buildPayload(frontendMode: ChatMode, userInput: string): ModeRequest {
    switch (frontendMode) {
        case 'guidance':
            return { question: userInput };
        case 'competitor':
            return { competitor: userInput };
        case 'weekly-report':
            return {};
        case 'task-recommendation':
            return {};
        case 'sales-propagation':
            return { question: userInput };
        case 'simulation':
            return { scenario: userInput };
        case 'idea-lab':
            return { idea: userInput };
        case 'execution':
            return {};
        default:
            return { question: userInput };
    }
}

// ─── Response → readable message formatters ─────────────────────────────────

function formatResponse(mode: ChatMode, data: Record<string, unknown>): string {
    switch (MODE_MAP[mode]) {
        case 'guidance':
            return formatGuidance(data as unknown as GuidanceResponse);
        case 'competitor':
            return formatCompetitor(data as unknown as CompetitorResponse);
        case 'weekly':
            return formatWeekly(data as unknown as WeeklyResponse);
        case 'task':
            return formatTasks(data as unknown as TaskResponse);
        case 'simulation':
            return formatSimulation(data as unknown as SimulationResponse);
        case 'ideation':
            return formatIdeation(data as unknown as IdeationResponse);
        case 'sales-propagation':
            return formatSales(data as any);
        default:
            return data.raw_response as string || JSON.stringify(data, null, 2);
    }
}

function formatGuidance(d: GuidanceResponse): string {
    let msg = d.advice || '';
    if (d.reasoning) msg += `\n\nReasoning: ${d.reasoning}`;
    if (d.next_steps?.length) msg += `\n\nNext steps:\n${d.next_steps.map(s => `• ${s}`).join('\n')}`;
    if (d.considerations?.length) msg += `\n\nConsiderations:\n${d.considerations.map(c => `• ${c}`).join('\n')}`;
    return msg;
}

function formatCompetitor(d: CompetitorResponse): string {
    let msg = d.analysis || d.competitor_overview || '';
    if (d.strengths?.length) msg += `\n\nStrengths:\n${d.strengths.map(s => `• ${s}`).join('\n')}`;
    if (d.weaknesses?.length) msg += `\n\nWeaknesses:\n${d.weaknesses.map(s => `• ${s}`).join('\n')}`;
    if (d.opportunities?.length) msg += `\n\nOpportunities:\n${d.opportunities.map(s => `• ${s}`).join('\n')}`;
    if (d.threats?.length) msg += `\n\nThreats:\n${d.threats.map(s => `• ${s}`).join('\n')}`;
    if (d.recommendations?.length) msg += `\n\nRecommendations:\n${d.recommendations.map(s => `• ${s}`).join('\n')}`;
    return msg;
}

function formatWeekly(d: WeeklyResponse): string {
    let msg = d.summary || '';
    if (d.achievements?.length) msg += `\n\nAchievements:\n${d.achievements.map(s => `✓ ${s}`).join('\n')}`;
    if (d.concerns?.length) msg += `\n\nConcerns:\n${d.concerns.map(s => `⚠ ${s}`).join('\n')}`;
    if (d.focus_areas?.length) msg += `\n\nFocus Areas:\n${d.focus_areas.map(s => `→ ${s}`).join('\n')}`;
    if (d.recommendations?.length) msg += `\n\nRecommendations:\n${d.recommendations.map(s => `• ${s}`).join('\n')}`;
    return msg;
}

function formatTasks(d: TaskResponse): string {
    if (!d.tasks?.length) return 'No new tasks to recommend at this time.';
    return `Generated ${d.tasks.length} tasks:\n\n` +
        d.tasks.map((t, i) => `${i + 1}. [${t.priority?.toUpperCase()}] ${t.title}\n   ${t.description}`).join('\n\n');
}

function formatSimulation(d: SimulationResponse): string {
    let msg = d.expected_outcome || '';
    if (d.impact) msg += `\n\nImpact: ${d.impact}`;
    if (d.confidence) msg += `\nConfidence: ${d.confidence}`;
    if (d.risks?.length) msg += `\n\nRisks:\n${d.risks.map(r => `⚠ ${r}`).join('\n')}`;
    return msg;
}

function formatIdeation(d: IdeationResponse): string {
    let msg = `Feasibility: ${d.feasibility || 'N/A'}`;
    if (d.cost_estimate) msg += `\nEstimated Cost: ${d.cost_estimate}`;
    if (d.timeline) msg += `\nTimeline: ${d.timeline}`;
    if (d.risks?.length) msg += `\n\nRisks:\n${d.risks.map(r => `⚠ ${r}`).join('\n')}`;
    if (d.recommendations?.length) msg += `\n\nRecommendations:\n${d.recommendations.map(s => `• ${s}`).join('\n')}`;
    return msg;
}

function formatSales(d: any): string {
    let msg = d.strategy_overview || '';
    if (d.target_segments?.length) {
        msg += `\n\n**Target Customer Profile (ICP):**\n` +
            d.target_segments.map((s: any) => `• **${s.name}**: ${s.value_prop} (Pains: ${s.pain_points?.join(', ')})`).join('\n');
    }
    if (d.outreach_channels?.length) {
        msg += `\n\n**Top Sales Channels:**\n${d.outreach_channels.map((c: string) => `• ${c}`).join('\n')}`;
    }
    if (d.objection_handling?.length) {
        msg += `\n\n**Objection Handling:**\n` +
            d.objection_handling.map((o: any) => `• *"${o.objection}"* → ${o.response}`).join('\n');
    }
    if (d.closing_tactics?.length) {
        msg += `\n\n**Closing Tactics:**\n${d.closing_tactics.map((t: string) => `• ${t}`).join('\n')}`;
    }
    if (d.sample_script) {
        msg += `\n\n**Sample Outreach Script:**\n\`\`\`\n${d.sample_script}\n\`\`\``;
    }
    return msg;
}

// ─── Exported API methods ───────────────────────────────────────────────────

export const brainApi = {
    /** Health check */
    health: () => api.get<{ status: string; service: string; version: string }>('/'),

    /** Send a chat message to the appropriate mode endpoint */
    sendMessage: async (mode: ChatMode, userInput: string) => {
        const backendMode = MODE_MAP[mode] || 'guidance';
        const payload = buildPayload(mode, userInput);
        const raw = await api.post<Record<string, unknown>>(`/mode/${backendMode}`, payload, { timeout: 60000 });

        return {
            content: formatResponse(mode, raw),
            metadata: raw,
        };
    },

    /** Run monitor mode — analyse live metrics and detect issues */
    runMonitor: async () => {
        const raw = await api.post<Record<string, unknown>>('/mode/monitor', {}, { timeout: 60000 });
        return {
            content: formatResponse('guidance', raw),
            metadata: raw,
        };
    },

    /** Get current company state */
    getState: () => api.get<CompanyState>('/state', { timeout: 10000 }),

    /** Update company state */
    updateState: (updates: StateUpdate) =>
        api.post<{ status: string; state: CompanyState }>('/state', updates, { timeout: 10000 }),

    /** Sync / refresh state */
    syncState: () => api.post<{ status: string; last_run: string }>('/sync'),

    /** Upload a PDF document */
    uploadPdf: (file: File) => api.upload('/upload/pdf', file),

    /** Upload a CSV data file */
    uploadCsv: (file: File) => api.upload('/upload/csv', file),

    /** Upload an Audio file for meeting analysis */
    uploadAudio: (file: File) => api.upload('/upload/audio', file),

    /** Send an email via automation */
    sendEmail: (data: { to: string; subject: string; body: string }) =>
        api.post<{ status: string; message: string }>('/automation/send-email', data),

    /** Schedule a meeting via automation */
    scheduleMeeting: (data: { title: string; start_time: string; duration_minutes: number; attendees: string[] }) =>
        api.post<{ status: string; ics_content: string }>('/automation/schedule-meeting', data),

    /** Delete an uploaded file */
    deleteFile: (filename: string) =>
        api.del<{ status: string; filename: string }>(`/upload/${encodeURIComponent(filename)}`),

    // ─── Metrics ────────────────────────────────────────────────────────────

    /** Get parsed metrics + computed KPIs from backend CSV data */
    getMetrics: () => api.get<MetricsResponse>('/metrics', { timeout: 10000 }),

    // ─── Task management ────────────────────────────────────────────────────

    /** Update a task's status (approve / reject / complete) */
    updateTask: (taskId: string, status: string, extra?: { title?: string; priority?: string }) =>
        api.patch<{ status: string; task_id: string; new_status: string }>(
            `/task/${encodeURIComponent(taskId)}`,
            { status, ...extra },
        ),

    // ─── Chat history ───────────────────────────────────────────────────────

    /** Get all saved chat sessions */
    getChatHistory: () =>
        api.get<{ sessions: SavedChatSession[] }>('/history'),

    /** Save a chat session */
    saveChatSession: (session: SavedChatSession) =>
        api.post<{ status: string; session_id: string }>('/history', session),

    /** Delete a chat session */
    deleteChatSession: (sessionId: string) =>
        api.del<{ status: string; session_id: string }>(
            `/history/${encodeURIComponent(sessionId)}`,
        ),

    // ─── Profile ────────────────────────────────────────────────────────────

    /** Get user profile from backend */
    getProfile: () => api.get<UserProfile>('/profile'),

    /** Update user profile */
    updateProfile: (data: Partial<UserProfile>) =>
        api.post<{ status: string; profile: UserProfile }>('/profile', data),

    // ─── Settings ───────────────────────────────────────────────────────────

    /** Get user settings */
    getSettings: () => api.get<UserSettings>('/settings'),

    /** Update user settings */
    updateSettings: (data: Partial<UserSettings>) =>
        api.post<{ status: string; settings: UserSettings }>('/settings', data),

    // ─── Supabase Data Endpoints ────────────────────────────────────────────

    /** Get uploaded files from Supabase */
    getSupabaseFiles: (fileType?: string) =>
        api.get<{ files: Record<string, unknown>[]; count: number }>(
            `/supabase/files${fileType ? `?file_type=${fileType}` : ''}`
        ),

    /** Get AI-generated alerts from Supabase */
    getSupabaseAlerts: (limit = 50) =>
        api.get<{ alerts: Record<string, unknown>[]; count: number }>(
            `/supabase/alerts?limit=${limit}`
        ),

    /** Mark a Supabase alert as read */
    markSupabaseAlertRead: (alertId: string) =>
        api.patch<{ status: string; alert_id: string }>(
            `/supabase/alerts/${encodeURIComponent(alertId)}/read`
        ),

    /** Get cached dashboard KPIs from Supabase */
    getSupabaseKpis: () =>
        api.get<{ has_data: boolean; kpis: MetricsKpis }>('/supabase/kpis'),

    /** Get company state from Supabase */
    getSupabaseState: () =>
        api.get<CompanyState>('/supabase/state'),

    /** Sync local state to Supabase */
    syncToSupabase: () =>
        api.post<{ status: string; last_run: string }>('/supabase/sync'),

    /** Run full pipeline: Supabase data → AI → Supabase alerts/KPIs */
    processAndStore: () =>
        api.post<{ status: string; issues_found: number; metrics_rows: number; state_synced: boolean }>(
            '/supabase/process', {}, { timeout: 120000 }
        ),

    /** Batch execute emails and calendar follow-ups from a meeting */
    executeMeetingBatch: (actions: { emails: any[]; calendar: any[] }) =>
        api.post<{ status: string; results: any }>('/meeting/execute-batch', actions),

    /** Sync strategic insights from a meeting to the Company Brain */
    syncMeetingToState: (insights: any) =>
        api.post<{ status: string; updates: any }>('/meeting/sync-state', insights),
};
