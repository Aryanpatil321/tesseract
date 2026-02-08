export type ChatMode =
    | 'competitor'
    | 'weekly-report'
    | 'task-recommendation'
    | 'sales'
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
    projections: { label: string; value: number }[];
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
