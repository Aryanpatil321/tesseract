import { WeeklyReportData } from '@/lib/types/chat.types';
import { CheckCircle2, AlertTriangle, Crosshair, Lightbulb, Calendar } from 'lucide-react';

export function WeeklyReportCard({ data }: { data: WeeklyReportData }) {
    if (!data) return null;

    return (
        <div className="my-4 glass rounded-2xl border border-border overflow-hidden">
            {/* Header */}
            <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                        <Calendar size={20} />
                    </div>
                    <div>
                        <h4 className="font-bold text-sm text-gray-100">Weekly Strategy Report</h4>
                        <p className="text-[10px] text-text-secondary uppercase tracking-widest">AI Generated Analysis</p>
                    </div>
                </div>
            </div>

            <div className="p-5 space-y-6">
                {/* Summary */}
                <div className="space-y-2">
                    <h5 className="text-xs font-bold text-text-secondary uppercase">Executive Summary</h5>
                    <p className="text-sm leading-relaxed text-gray-200">
                        {data.summary}
                    </p>
                </div>

                {/* Grid Layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Achievements */}
                    <div className="space-y-3 p-4 bg-green-500/5 rounded-xl border border-green-500/10">
                        <h5 className="text-xs font-bold text-green-400 flex items-center gap-2"><CheckCircle2 size={14} /> Key Achievements</h5>
                        <ul className="space-y-2">
                            {data.achievements?.map((item, i) => (
                                <li key={i} className="text-xs text-gray-300 flex gap-2 items-start">
                                    <span className="mt-1 w-1 h-1 rounded-full bg-green-500/50 shrink-0" />
                                    {item}
                                </li>
                            )) || <li className="text-xs text-gray-500 italic">None reported</li>}
                        </ul>
                    </div>

                    {/* Concerns */}
                    <div className="space-y-3 p-4 bg-red-500/5 rounded-xl border border-red-500/10">
                        <h5 className="text-xs font-bold text-red-400 flex items-center gap-2"><AlertTriangle size={14} /> Concerns & Risks</h5>
                        <ul className="space-y-2">
                            {data.concerns?.map((item, i) => (
                                <li key={i} className="text-xs text-gray-300 flex gap-2 items-start">
                                    <span className="mt-1 w-1 h-1 rounded-full bg-red-500/50 shrink-0" />
                                    {item}
                                </li>
                            )) || <li className="text-xs text-gray-500 italic">None reported</li>}
                        </ul>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Focus Areas */}
                    <div className="space-y-3 p-4 bg-blue-500/5 rounded-xl border border-blue-500/10">
                        <h5 className="text-xs font-bold text-blue-400 flex items-center gap-2"><Crosshair size={14} /> Strategic Focus</h5>
                        <ul className="space-y-2">
                            {data.focus_areas?.map((item, i) => (
                                <li key={i} className="text-xs text-gray-300 flex gap-2 items-start">
                                    <span className="mt-1 w-1 h-1 rounded-full bg-blue-500/50 shrink-0" />
                                    {item}
                                </li>
                            )) || <li className="text-xs text-gray-500 italic">None defined</li>}
                        </ul>
                    </div>

                    {/* Recommendations */}
                    <div className="space-y-3 p-4 bg-yellow-500/5 rounded-xl border border-yellow-500/10">
                        <h5 className="text-xs font-bold text-yellow-400 flex items-center gap-2"><Lightbulb size={14} /> Recommendations</h5>
                        <ul className="space-y-2">
                            {data.recommendations?.map((item, i) => (
                                <li key={i} className="text-xs text-gray-300 flex gap-2 items-start">
                                    <span className="mt-1 w-1 h-1 rounded-full bg-yellow-500/50 shrink-0" />
                                    {item}
                                </li>
                            )) || <li className="text-xs text-gray-500 italic">None provided</li>}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
