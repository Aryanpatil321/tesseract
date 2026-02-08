import { create } from 'zustand';
import { Alert, MetricData } from '../types/dashboard.types';
import { brainApi, CompanyState, MetricsKpis } from '../api/brain';
import { supabaseApi, SupabaseAlert } from '../supabase';

// Debounce timer for real-time updates
let _realtimeDebounce: ReturnType<typeof setTimeout> | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _realtimeChannel: any = null;

interface DashboardStore {
    alerts: Alert[];
    metrics: MetricData[];
    timePeriod: string;
    companyState: CompanyState | null;
    kpis: MetricsKpis | null;
    revenueChartData: { name: string; value: number }[];
    customerChartData: { name: string; value: number }[];
    isLoading: boolean;
    lastFetched: string | null;
    dataSource: 'supabase' | 'backend' | 'none';
    setTimePeriod: (period: string) => void;
    markAlertRead: (id: string) => void;
    fetchDashboard: () => Promise<void>;
    runMonitor: () => Promise<void>;
    syncState: () => Promise<void>;
    processAndStore: () => Promise<void>;
    subscribeRealtime: () => void;
    unsubscribeRealtime: () => void;
}

// Fallback alerts when backend has no data
const FALLBACK_ALERTS: Alert[] = [
    { id: 'fb-1', title: 'No Data Yet', description: 'Upload CSV metrics and run Monitor mode to populate your dashboard.', reason: '', severity: 'info', timestamp: 'Now', category: 'System', isRead: false },
];

function buildMetricsFromKpis(kpis: MetricsKpis): MetricData[] {
    return [
        {
            label: 'Total Revenue',
            value: `$${kpis.total_revenue.toLocaleString()}`,
            change: kpis.revenue_change,
            trend: kpis.revenue_change >= 0 ? 'up' : 'down',
            icon: 'DollarSign',
        },
        {
            label: 'Customers',
            value: kpis.total_customers.toLocaleString(),
            change: kpis.customer_change,
            trend: kpis.customer_change >= 0 ? 'up' : 'down',
            icon: 'Users',
        },
        {
            label: 'Churn Rate',
            value: `${kpis.avg_churn_rate}%`,
            change: kpis.avg_churn_rate,
            trend: kpis.avg_churn_rate <= 3 ? 'down' : 'up',
            icon: 'TrendingUp',
        },
        {
            label: 'Avg. Deal Size',
            value: `$${kpis.avg_deal_size.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
            change: 0,
            trend: 'up',
            icon: 'Zap',
        },
    ];
}

export const useDashboardStore = create<DashboardStore>((set, get) => ({
    alerts: FALLBACK_ALERTS,
    metrics: [],
    timePeriod: '7 Days',
    companyState: null,
    kpis: null,
    revenueChartData: [],
    customerChartData: [],
    isLoading: false,
    lastFetched: null,
    dataSource: 'none',

    setTimePeriod: (period) => set({ timePeriod: period }),

    markAlertRead: (id) => {
        // Mark read locally
        set((state) => ({
            alerts: state.alerts.map(a => a.id === id ? { ...a, isRead: true } : a)
        }));
        // Also mark read in Supabase (fire-and-forget)
        supabaseApi.markAlertRead(id).catch(() => {});
    },

    fetchDashboard: async () => {
        set({ isLoading: true });
        try {
            let alerts: Alert[] = [];
            let kpis: MetricsKpis | null = null;
            let companyState: CompanyState | null = null;
            let dataSource: 'supabase' | 'backend' | 'none' = 'none';

            // 1. Fire all Supabase queries in parallel (with short timeouts)
            const [sbAlertsRes, sbKpisRes, sbStateRes] = await Promise.allSettled([
                supabaseApi.getAlerts(50),
                supabaseApi.getDashboardKpis(),
                supabaseApi.getCompanyState(),
            ]);

            if (sbAlertsRes.status === 'fulfilled' && sbAlertsRes.value?.length > 0) {
                alerts = sbAlertsRes.value.map((a: SupabaseAlert) => ({
                    id: a.id,
                    title: a.title,
                    description: a.description,
                    reason: (a.metadata as Record<string, unknown>)?.reason as string || '',
                    severity: a.severity,
                    timestamp: new Date(a.created_at).toLocaleString(),
                    category: a.category,
                    isRead: a.is_read,
                }));
                dataSource = 'supabase';
            }

            if (sbKpisRes.status === 'fulfilled' && sbKpisRes.value) {
                kpis = sbKpisRes.value;
                dataSource = 'supabase';
            }

            if (sbStateRes.status === 'fulfilled' && sbStateRes.value) {
                companyState = sbStateRes.value;
            }

            // 2. Fallback to BigBrain API only if Supabase had no KPIs
            if (!kpis) {
                try {
                    const [backendState, metricsRes] = await Promise.all([
                        brainApi.getState(),
                        brainApi.getMetrics(),
                    ]);
                    companyState = companyState || backendState;

                    if (metricsRes.has_data && metricsRes.kpis) {
                        kpis = metricsRes.kpis;
                        dataSource = 'backend';
                    }

                    if (alerts.length === 0 && backendState.issues?.length > 0) {
                        alerts = backendState.issues.map((issue, i) => {
                            const iss = issue as Record<string, string>;
                            return {
                                id: `backend-${i}`,
                                title: iss.description?.slice(0, 50) || `Issue ${i + 1}`,
                                description: iss.description || String(issue),
                                reason: iss.reason || '',
                                severity: mapSeverity(iss.severity),
                                timestamp: backendState.last_run
                                    ? new Date(backendState.last_run).toLocaleString()
                                    : 'From analysis',
                                category: iss.source || 'Metrics',
                                isRead: false,
                            };
                        });
                        dataSource = 'backend';
                    }
                } catch {
                    // Backend offline too
                }
            }

            // Update store
            set({
                companyState,
                lastFetched: new Date().toISOString(),
                dataSource,
                alerts: alerts.length > 0 ? alerts : FALLBACK_ALERTS,
            });

            if (kpis) {
                set({
                    kpis,
                    metrics: buildMetricsFromKpis(kpis),
                    revenueChartData: kpis.revenue_trend.map(p => ({ name: p.date, value: p.value })),
                    customerChartData: kpis.customer_trend.map(p => ({ name: p.date, value: p.value })),
                });
            }

            set({ isLoading: false });
        } catch {
            set({ isLoading: false });
        }
    },

    runMonitor: async () => {
        set({ isLoading: true });
        try {
            // Call monitor mode → AI analyses data → saves alerts/state to Supabase
            await brainApi.runMonitor();
            await brainApi.syncState();
            // Re-fetch to show updated data
            await get().fetchDashboard();
        } catch {
            set({ isLoading: false });
        }
    },

    processAndStore: async () => {
        set({ isLoading: true });
        try {
            // Full pipeline: Supabase data → AI → store back
            await brainApi.processAndStore();
            // Refresh dashboard
            await get().fetchDashboard();
        } catch {
            set({ isLoading: false });
        }
    },

    syncState: async () => {
        try {
            await brainApi.syncToSupabase();
            await get().fetchDashboard();
        } catch {
            // silent
        }
    },

    subscribeRealtime: () => {
        // Prevent duplicate subscriptions
        if (_realtimeChannel) return;

        _realtimeChannel = supabaseApi.subscribeToDashboardChanges(() => {
            // Debounce: wait 1s after last change before refreshing
            // (multiple rows often arrive in quick succession)
            if (_realtimeDebounce) clearTimeout(_realtimeDebounce);
            _realtimeDebounce = setTimeout(() => {
                get().fetchDashboard();
            }, 1000);
        });
    },

    unsubscribeRealtime: () => {
        if (_realtimeChannel) {
            supabaseApi.unsubscribe(_realtimeChannel);
            _realtimeChannel = null;
        }
        if (_realtimeDebounce) {
            clearTimeout(_realtimeDebounce);
            _realtimeDebounce = null;
        }
    },
}));

function mapSeverity(s?: string): 'critical' | 'warning' | 'info' {
    if (s === 'high') return 'critical';
    if (s === 'medium') return 'warning';
    return 'info';
}
