'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { StatCard } from '@/components/dashboard/StatCard';
import { AlertCard } from '@/components/dashboard/AlertCard';
import { AlertDetailModal } from '@/components/dashboard/AlertDetailModal';
import { useDashboardStore } from '@/lib/stores/dashboardStore';
import { DollarSign, Users, TrendingUp, Zap, Calendar, RefreshCw, Activity } from 'lucide-react';
import { AreaChart, Area, LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

const miniChartData = Array.from({ length: 20 }, (_, i) => ({
    value: Math.sin(i / 3) * 10 + 50 + Math.random() * 10
}));

const ICON_MAP: Record<string, React.ReactNode> = {
    DollarSign: <DollarSign size={20} className="text-white" />,
    Users: <Users size={20} className="text-white" />,
    TrendingUp: <TrendingUp size={20} className="text-white" />,
    Zap: <Zap size={20} className="text-white" />,
};

export default function DashboardPage() {
    const {
        alerts,
        metrics,
        timePeriod,
        setTimePeriod,
        fetchDashboard,
        runMonitor,
        processAndStore,
        isLoading,
        companyState,
        revenueChartData,
        customerChartData,
        lastFetched,
        dataSource,
        subscribeRealtime,
        unsubscribeRealtime,
    } = useDashboardStore();

    // Fetch from backend on mount + subscribe to real-time updates
    React.useEffect(() => {
        fetchDashboard();
        subscribeRealtime();
        return () => unsubscribeRealtime();
    }, [fetchDashboard, subscribeRealtime, unsubscribeRealtime]);

    // Show a loading skeleton for first paint
    if (isLoading && !lastFetched) {
        return (
            <Layout>
                <div className="space-y-8 animate-pulse">
                    <div>
                        <div className="h-8 w-64 bg-muted rounded-xl mb-2" />
                        <div className="h-4 w-96 bg-muted rounded-lg" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-36 bg-muted rounded-3xl border border-border" />
                        ))}
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="h-72 bg-muted rounded-3xl border border-border" />
                        <div className="h-72 bg-muted rounded-3xl border border-border" />
                    </div>
                    <div>
                        <div className="h-6 w-40 bg-muted rounded-lg mb-4" />
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-20 bg-muted rounded-2xl border border-border" />
                            ))}
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    // Chart data: use backend data if available, otherwise show placeholder
    const revData = revenueChartData.length > 0
        ? revenueChartData
        : [{ name: 'No data', value: 0 }];

    const custData = customerChartData.length > 0
        ? customerChartData.map(p => ({ name: p.name, users: p.value }))
        : [{ name: 'No data', users: 0 }];

    return (
        <Layout>
            <div className="space-y-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Company Dashboard</h1>
                        <p className="text-text-secondary">
                            {companyState?.company_summary
                                ? companyState.company_summary.slice(0, 80) + (companyState.company_summary.length > 80 ? '...' : '')
                                : 'Upload data and run Monitor to populate your dashboard.'}
                        </p>
                        {lastFetched && (
                            <p className="text-text-secondary text-xs mt-1">
                                Last updated: {new Date(lastFetched).toLocaleString()}
                                {dataSource !== 'none' && (
                                    <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/20 text-primary">
                                        via {dataSource === 'supabase' ? 'Supabase' : 'BigBrain'}
                                    </span>
                                )}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => processAndStore()}
                            disabled={isLoading}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl hover:bg-emerald-500/20 transition-colors disabled:opacity-50 text-sm font-bold"
                            title="Process uploaded data through AI and store results in Supabase"
                        >
                            <Zap size={16} className={isLoading ? 'animate-pulse' : ''} />
                            {isLoading ? 'Processing...' : 'Process & Store'}
                        </button>
                        <button
                            onClick={() => runMonitor()}
                            disabled={isLoading}
                            className="flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 text-primary rounded-xl hover:bg-primary/20 transition-colors disabled:opacity-50 text-sm font-bold"
                            title="Run AI Monitor to analyse metrics and detect issues"
                        >
                            <Activity size={16} className={isLoading ? 'animate-pulse' : ''} />
                            {isLoading ? 'Analysing...' : 'Run Monitor'}
                        </button>
                        <button
                            onClick={() => fetchDashboard()}
                            disabled={isLoading}
                            className="p-2 bg-muted border border-border rounded-xl hover:bg-primary/10 transition-colors disabled:opacity-50"
                            title="Refresh data from BigBrain"
                        >
                            <RefreshCw size={18} className={isLoading ? 'animate-spin text-primary' : 'text-text-secondary'} />
                        </button>
                        <select
                            value={timePeriod}
                            onChange={(e) => setTimePeriod(e.target.value)}
                            className="px-4 py-2 bg-muted border border-border rounded-xl outline-none text-sm font-medium"
                        >
                            <option>7 Days</option>
                            <option>30 Days</option>
                            <option>90 Days</option>
                        </select>
                    </div>
                </div>

                {/* Stats Grid — driven by backend KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {metrics.length > 0 ? metrics.map((m, i) => (
                        <StatCard
                            key={i}
                            label={m.label}
                            value={String(m.value)}
                            change={m.change}
                            trend={m.trend}
                            symbol={m.label.slice(0, 3).toUpperCase()}
                            chartData={miniChartData}
                            price="From BigBrain"
                            icon={ICON_MAP[m.icon] || <Zap size={20} className="text-white" />}
                        />
                    )) : (
                        <>
                            {['Revenue', 'Customers', 'Churn', 'Deals'].map((label, i) => (
                                <StatCard
                                    key={i}
                                    label={label}
                                    value="—"
                                    change={0}
                                    trend="up"
                                    symbol={label.slice(0, 3).toUpperCase()}
                                    chartData={miniChartData}
                                    price="Upload CSV data"
                                    icon={Object.values(ICON_MAP)[i]}
                                />
                            ))}
                        </>
                    )}
                </div>

                {/* Charts Section — powered by backend CSV data */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="glass-dark rounded-3xl p-6 border border-border">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="font-bold text-lg">Revenue Overview</h3>
                                <p className="text-text-secondary text-xs">
                                    {revenueChartData.length > 0 ? 'From uploaded CSV data' : 'Upload CSV to see real data'}
                                </p>
                            </div>
                            <Calendar size={20} className="text-text-secondary" />
                        </div>
                        <ResponsiveContainer width="100%" height={200}>
                            <AreaChart data={revData}>
                                <defs>
                                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis
                                    dataKey="name"
                                    stroke="#4a5568"
                                    style={{ fontSize: '12px' }}
                                />
                                <YAxis
                                    stroke="#4a5568"
                                    style={{ fontSize: '12px' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1a1a1a',
                                        border: '1px solid #2d2d2d',
                                        borderRadius: '12px'
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#8b5cf6"
                                    strokeWidth={2}
                                    fill="url(#revenueGradient)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="glass-dark rounded-3xl p-6 border border-border">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="font-bold text-lg">Customer Trend</h3>
                                <p className="text-text-secondary text-xs">
                                    {customerChartData.length > 0 ? 'From uploaded CSV data' : 'Upload CSV to see real data'}
                                </p>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={200}>
                            <LineChart data={custData}>
                                <XAxis
                                    dataKey="name"
                                    stroke="#4a5568"
                                    style={{ fontSize: '12px' }}
                                />
                                <YAxis
                                    stroke="#4a5568"
                                    style={{ fontSize: '12px' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1a1a1a',
                                        border: '1px solid #2d2d2d',
                                        borderRadius: '12px'
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="users"
                                    stroke="#8b5cf6"
                                    strokeWidth={2}
                                    dot={{ fill: '#8b5cf6', r: 4 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Alerts Section */}
                <div>
                    <h2 className="text-xl font-bold mb-4">Critical Alerts</h2>
                    <div className="grid gap-4">
                        {alerts.slice(0, 3).map(alert => (
                            <AlertCard key={alert.id} alert={alert} />
                        ))}
                    </div>
                </div>

                {/* Modals */}
                {alerts.map(alert => (
                    <AlertDetailModal key={alert.id} alertId={`alert-${alert.id}`} />
                ))}
            </div>
        </Layout>
    );
}
