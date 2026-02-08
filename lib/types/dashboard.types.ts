export interface MetricData {
    label: string;
    value: string | number;
    change: number;
    trend: 'up' | 'down';
    icon: string;
}

export interface Alert {
    id: string;
    title: string;
    description: string;
    reason?: string;
    severity: 'critical' | 'warning' | 'info';
    timestamp: string;
    category: string;
    isRead: boolean;
}

export interface ChartDataPoint {
    name: string;
    [key: string]: string | number;
}

export interface TimelineEvent {
    mode: string;
    input: Record<string, unknown>;
    result_summary: string;
    state_updated: boolean;
    time: string;
}
