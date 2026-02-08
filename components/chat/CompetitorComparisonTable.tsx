import { CompetitorData } from '@/lib/types/chat.types';
import { ShieldAlert, TrendingUp, Zap, Target, Search } from 'lucide-react';

export function CompetitorAnalysisCard({ data }: { data: CompetitorData[] }) {
    if (!data || data.length === 0) return null;
    const comp = data[0]; // Assuming one competitor focus for deep analysis

    return (
        <div className="my-4 glass rounded-2xl border border-border overflow-hidden">
            {/* Header */}
            <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center text-red-400">
                        <Target size={20} />
                    </div>
                    <div>
                        <h4 className="font-bold text-sm text-gray-100">{comp.name}</h4>
                        <p className="text-[10px] text-text-secondary uppercase tracking-widest">Competitive Analysis</p>
                    </div>
                </div>
            </div>

            <div className="p-5 space-y-6">
                {/* Executive Summary */}
                <div className="space-y-2">
                    <h5 className="text-xs font-bold text-text-secondary uppercase">Executive Summary</h5>
                    <p className="text-sm leading-relaxed text-gray-200">
                        {comp.offering || comp.analysis}
                    </p>
                </div>

                {/* Market Overview */}
                {comp.competitor_overview && (
                    <div className="p-3 bg-muted/30 rounded-xl border border-white/5">
                        <h5 className="text-xs font-bold text-text-secondary mb-1">Market Standing</h5>
                        <p className="text-sm text-gray-300">{comp.competitor_overview}</p>
                    </div>
                )}

                {/* SWOT Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <h5 className="text-xs font-bold text-green-400 flex items-center gap-1"><Zap size={12} /> Strengths</h5>
                        <ul className="text-xs space-y-1 text-text-secondary list-disc list-inside">
                            {comp.strengths?.map((s, i) => <li key={i}>{s}</li>) || <li className="italic opacity-50">No data</li>}
                        </ul>
                    </div>
                    <div className="space-y-2">
                        <h5 className="text-xs font-bold text-red-400 flex items-center gap-1"><ShieldAlert size={12} /> Weaknesses</h5>
                        <ul className="text-xs space-y-1 text-text-secondary list-disc list-inside">
                            {comp.weaknesses?.map((w, i) => <li key={i}>{w}</li>) || <li className="italic opacity-50">No data</li>}
                        </ul>
                    </div>
                    <div className="space-y-2">
                        <h5 className="text-xs font-bold text-blue-400 flex items-center gap-1"><TrendingUp size={12} /> Opportunities</h5>
                        <ul className="text-xs space-y-1 text-text-secondary list-disc list-inside">
                            {comp.opportunities?.map((o, i) => <li key={i}>{o}</li>) || <li className="italic opacity-50">No data</li>}
                        </ul>
                    </div>
                    <div className="space-y-2">
                        <h5 className="text-xs font-bold text-orange-400 flex items-center gap-1"><Search size={12} /> Threats</h5>
                        <ul className="text-xs space-y-1 text-text-secondary list-disc list-inside">
                            {comp.threats?.map((t, i) => <li key={i}>{t}</li>) || <li className="italic opacity-50">No data</li>}
                        </ul>
                    </div>
                </div>

                {/* Recommendations */}
                {comp.recommendations && comp.recommendations.length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-white/10">
                        <h5 className="text-xs font-bold text-white uppercase">Strategic Recommendations</h5>
                        <div className="grid gap-3">
                            {comp.recommendations.map((rec, i) => (
                                <div key={i} className="flex gap-3 p-3 bg-gradient-to-r from-primary/10 to-transparent rounded-xl border border-primary/20">
                                    <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${rec.priority === 'High' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-yellow-500'}`} />
                                    <div>
                                        <h6 className="text-sm font-bold text-white mb-0.5">{rec.title}</h6>
                                        <p className="text-xs text-text-secondary leading-relaxed">{rec.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
