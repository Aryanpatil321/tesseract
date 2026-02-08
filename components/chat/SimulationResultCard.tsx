'use client';

import { SimulationResult } from '@/lib/types/chat.types';
import { AlertTriangle, TrendingUp, TrendingDown, Zap, ChevronDown, ChevronUp, Target } from 'lucide-react';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function SimulationResultCard({ result }: { result: SimulationResult }) {
    const [isExpanded, setIsExpanded] = React.useState(true);

    if (!result) return null;

    // Simple mini chart component
    const MiniChart = ({ values }: { values: number[] }) => {
        const max = Math.max(...values, 1);
        return (
            <div className="flex items-end gap-[2px] h-8 pt-2">
                {values.map((v, i) => (
                    <div
                        key={i}
                        className="w-1.5 bg-cyan-400/40 rounded-t-sm transition-all hover:bg-cyan-400"
                        style={{ height: `${(v / max) * 100}%` }}
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="my-4 glass rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
            {/* Header */}
            <div
                className="p-5 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-b border-white/5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-cyan-500/20 rounded-2xl flex items-center justify-center text-cyan-400 shadow-inner">
                        <Zap size={24} />
                    </div>
                    <div>
                        <h4 className="font-bold text-lg text-gray-100">Scenario Simulation</h4>
                        <p className="text-[10px] text-cyan-400/70 uppercase tracking-[0.2em] font-black">{result.scenario}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end">
                        <span className="text-xl font-black text-cyan-400">{result.confidence || 'N/A'}</span>
                        <span className="text-[8px] text-text-secondary uppercase tracking-widest font-bold">Confidence</span>
                    </div>
                    {isExpanded ? <ChevronUp size={20} className="text-text-secondary" /> : <ChevronDown size={20} className="text-text-secondary" />}
                </div>
            </div>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-6 space-y-6">
                            {/* Outcome Text */}
                            <div className="space-y-2">
                                <h5 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em]">Expected Outcome</h5>
                                <p className="text-sm leading-relaxed text-gray-200 bg-white/5 p-4 rounded-2xl border border-white/5">
                                    {result.outcome}
                                </p>
                            </div>

                            {/* Launch Readiness Section */}
                            {result.launch_readiness && (
                                <div className="p-5 rounded-2xl bg-cyan-500/5 border border-cyan-500/10 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
                                                <TrendingUp size={16} />
                                            </div>
                                            <h5 className="text-xs font-bold text-gray-100 uppercase tracking-wider">Launch Readiness</h5>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg font-black text-cyan-400">{result.launch_readiness.score}%</span>
                                            <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-cyan-400"
                                                    style={{ width: `${result.launch_readiness.score}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3 rounded-xl bg-black/20 text-[11px] text-cyan-200 border border-cyan-500/20">
                                        <span className="font-bold">Recommendation:</span> {result.launch_readiness.recommendation}
                                    </div>
                                    {result.launch_readiness.missing_pieces && result.launch_readiness.missing_pieces.length > 0 && (
                                        <div className="space-y-2">
                                            <p className="text-[10px] text-text-secondary uppercase font-bold px-1">Gaps to Close</p>
                                            <div className="flex flex-wrap gap-2">
                                                {result.launch_readiness.missing_pieces.map((p, i) => (
                                                    <span key={i} className="px-2 py-1 rounded-lg bg-red-500/10 text-red-300 text-[10px] border border-red-500/20">
                                                        {p}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Market Scope & Blueprint Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Market Scope */}
                                {result.market_scope && (
                                    <div className="space-y-3">
                                        <h5 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-1">Market Scope</h5>
                                        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                                            <div>
                                                <p className="text-[9px] text-text-secondary uppercase font-bold">Estimated TAM</p>
                                                <p className="text-sm font-bold text-gray-100">{result.market_scope.tam}</p>
                                            </div>
                                            <div>
                                                <p className="text-[9px] text-text-secondary uppercase font-bold">Competition</p>
                                                <p className="text-xs text-cyan-400">{result.market_scope.competition_level}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[9px] text-text-secondary uppercase font-bold">Barriers</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {result.market_scope.entry_barriers.map((b, i) => (
                                                        <span key={i} className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 text-gray-400">
                                                            {b}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Marketing Blueprint */}
                                {result.marketing_blueprint && (
                                    <div className="space-y-3">
                                        <h5 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-1">Marketing Blueprint</h5>
                                        <div className="space-y-2">
                                            {result.marketing_blueprint.map((m, i) => (
                                                <div key={i} className="p-3 rounded-xl bg-[#0F0F15] border border-white/5 flex gap-3 items-start">
                                                    <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                                                        <Target size={14} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] text-primary uppercase font-black tracking-tighter">{m.phase}</p>
                                                        <p className="text-[11px] text-gray-200 font-bold">{m.tactic}</p>
                                                        <p className="text-[9px] text-text-secondary">{m.channel}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Projections Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {(result.projections || []).map((proj, i) => (
                                    <div key={i} className="bg-[#0F0F15] p-4 rounded-2xl border border-white/5 flex items-center justify-between group">
                                        <div className="min-w-0">
                                            <p className="text-[10px] text-text-secondary uppercase font-bold mb-1">{proj.label}</p>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-gray-100">
                                                    {proj.values[proj.values.length - 1].toLocaleString()}
                                                </span>
                                                {proj.trend === 'Increasing' ? (
                                                    <TrendingUp size={12} className="text-green-500" />
                                                ) : (
                                                    <TrendingDown size={12} className="text-red-500" />
                                                )}
                                            </div>
                                        </div>
                                        <MiniChart values={proj.values} />
                                    </div>
                                ))}
                            </div>

                            {/* Footer Metrics */}
                            <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2 text-xs text-text-secondary">
                                        <AlertTriangle size={14} className="text-yellow-500" />
                                        Risk Level:
                                    </div>
                                    <div className="flex gap-1">
                                        {[...Array(10)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={`w-1.5 h-3 rounded-full ${i < result.riskScore ? 'bg-red-500/60' : 'bg-white/5'}`}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <button className="text-[10px] text-cyan-400 font-black uppercase tracking-widest hover:text-white transition-colors">
                                    Export Analysis
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
