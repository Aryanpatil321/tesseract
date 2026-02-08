export type ChatMode =
    | 'competitor'
    | 'weekly-report'
    | 'task-recommendation'
    | 'sales-propagation'
    | 'simulation'
    | 'guidance'
    | 'execution'
    | 'idea-lab';

export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    mode: ChatMode;
    timestamp: string;
    metadata?: any;
}

export interface ChatSession {
    id: string;
    title: string;
    mode: ChatMode;
    lastMessage: string;
    timestamp: string;
}

export interface TaskRecommendation {
    id: string;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
}

export interface SimulationResult {
    scenario: string;
    outcome: string;
    riskScore: number;
    confidence?: string;
    projections: { label: string; values: number[]; trend: string }[];
    launch_readiness?: {
        score: number;
        recommendation: string;
        missing_pieces: string[];
    };
    market_scope?: {
        tam: string;
        competition_level: string;
        entry_barriers: string[];
    };
    marketing_blueprint?: { phase: string; tactic: string; channel: string }[];
}

export interface CompetitorData {
    name: string;
    offering: string; // analysis
    strategy: string; // overview
    pricing: string; // empty or specific field
    analysis?: string;
    competitor_overview?: string;
    strengths?: string[];
    weaknesses?: string[];
    opportunities?: string[];
    threats?: string[];
    recommendations?: { title: string; description: string; priority: 'High' | 'Medium' | 'Low' }[];
}

export interface WeeklyReportData {
    summary: string;
    achievements: string[];
    concerns: string[];
    focus_areas: string[];
    recommendations: string[];
}

export interface MeetingAnalysisData {
    summary: string;
    action_items: { description: string; assignee: string; priority: string }[];
    email_drafts: { to: string; subject: string; body: string }[];
    calendar_events: { title: string; start_time: string; duration_minutes: number; attendees: string[] }[];
}

export interface SalesData {
    strategy_overview: string;
    target_segments: { name: string; pain_points: string[]; value_prop: string }[];
    leads: { company: string; role: string; angle: string }[];
    outreach_channels: string[];
    sample_script: string;
    estimated_roi: string;
    objection_handling?: { objection: string; response: string }[];
    closing_tactics?: string[];
}

export interface IdeationData {
    feasibility_score: number;
    feasibility: string;
    risks: string[];
    cost_estimate: string;
    timeline: string;
    recommendations: string[];
    next_steps: { step: string; priority: string }[];
    market_gap?: string;
    revenue_model?: { model: string; description: string };
    competitive_moat?: string;
    target_persona?: { name: string; traits: string[] };
}
