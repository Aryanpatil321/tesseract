-- ============================================================================
-- Supabase Schema for AI Brain Application
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard → SQL Editor)
-- ============================================================================

-- 1. Uploaded Files — tracks all uploaded PDFs and CSVs
CREATE TABLE IF NOT EXISTS uploaded_files (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    filename TEXT NOT NULL,
    file_type TEXT NOT NULL CHECK (file_type IN ('pdf', 'csv')),
    file_size BIGINT DEFAULT 0,
    extracted_text TEXT DEFAULT '',
    content_preview TEXT DEFAULT '',
    row_count INTEGER DEFAULT 0,
    columns JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Metrics Data — parsed CSV rows stored individually
CREATE TABLE IF NOT EXISTS metrics_data (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    file_id UUID REFERENCES uploaded_files(id) ON DELETE CASCADE,
    row_data JSONB NOT NULL,
    date TEXT,
    revenue NUMERIC,
    expenses NUMERIC,
    customers NUMERIC,
    churn_rate NUMERIC,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Company State — replaces local state.json
CREATE TABLE IF NOT EXISTS company_state (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_summary TEXT DEFAULT '',
    goals JSONB DEFAULT '[]'::jsonb,
    metrics_summary TEXT DEFAULT '',
    issues JSONB DEFAULT '[]'::jsonb,
    decisions JSONB DEFAULT '[]'::jsonb,
    tasks JSONB DEFAULT '[]'::jsonb,
    timeline JSONB DEFAULT '[]'::jsonb,
    documents JSONB DEFAULT '[]'::jsonb,
    last_run TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Alerts — AI-generated alerts from monitor/analysis
CREATE TABLE IF NOT EXISTS alerts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    severity TEXT DEFAULT 'info' CHECK (severity IN ('critical', 'warning', 'info')),
    category TEXT DEFAULT 'System',
    source TEXT DEFAULT 'monitor',
    is_read BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Dashboard KPIs — computed KPIs cached for fast dashboard loading
CREATE TABLE IF NOT EXISTS dashboard_kpis (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    total_revenue NUMERIC DEFAULT 0,
    latest_revenue NUMERIC DEFAULT 0,
    revenue_change NUMERIC DEFAULT 0,
    total_customers INTEGER DEFAULT 0,
    customer_change NUMERIC DEFAULT 0,
    avg_churn_rate NUMERIC DEFAULT 0,
    avg_deal_size NUMERIC DEFAULT 0,
    revenue_trend JSONB DEFAULT '[]'::jsonb,
    customer_trend JSONB DEFAULT '[]'::jsonb,
    computed_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Weekly Reports — stores historical weekly summaries for comparison
CREATE TABLE IF NOT EXISTS weekly_reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    week_start_date TIMESTAMPTZ DEFAULT now(),
    summary TEXT DEFAULT '',
    achievements JSONB DEFAULT '[]'::jsonb,
    concerns JSONB DEFAULT '[]'::jsonb,
    focus_areas JSONB DEFAULT '[]'::jsonb,
    recommendations JSONB DEFAULT '[]'::jsonb,
    metrics_snapshot JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Indexes for performance ────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_metrics_file_id ON metrics_data(file_id);
CREATE INDEX IF NOT EXISTS idx_metrics_date ON metrics_data(date);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_created ON alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_uploaded_files_type ON uploaded_files(file_type);

-- ─── Disable RLS for development (enable later with proper policies) ────────
ALTER TABLE uploaded_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE dashboard_kpis ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_reports ENABLE ROW LEVEL SECURITY;

-- Allow all operations with anon key during development
CREATE POLICY "Allow all on uploaded_files" ON uploaded_files FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on metrics_data" ON metrics_data FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on company_state" ON company_state FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on alerts" ON alerts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on dashboard_kpis" ON dashboard_kpis FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on weekly_reports" ON weekly_reports FOR ALL USING (true) WITH CHECK (true);

-- ─── Insert default company state row ───────────────────────────────────────
INSERT INTO company_state (company_summary, goals, metrics_summary, issues, decisions, tasks, timeline, documents)
VALUES ('', '[]'::jsonb, '', '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, '[]'::jsonb)
ON CONFLICT DO NOTHING;

-- ─── Updated_at trigger function ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at_uploaded_files
    BEFORE UPDATE ON uploaded_files
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_updated_at_company_state
    BEFORE UPDATE ON company_state
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Enable Realtime for live dashboard updates ────────────────────────────
-- This allows the frontend to receive instant updates when data changes.
ALTER PUBLICATION supabase_realtime ADD TABLE alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE dashboard_kpis;
ALTER PUBLICATION supabase_realtime ADD TABLE company_state;
ALTER PUBLICATION supabase_realtime ADD TABLE uploaded_files;
ALTER PUBLICATION supabase_realtime ADD TABLE metrics_data;
ALTER PUBLICATION supabase_realtime ADD TABLE weekly_reports;
