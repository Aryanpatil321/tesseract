'use client';

import React from 'react';
import { SalesData } from '@/lib/types/chat.types';
import {
    Target, MessageSquare, TrendingUp,
    ArrowRight, CheckCircle2, ChevronDown, ChevronUp,
    Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function SalesStrategyCard({ data }: { data: SalesData }) {
    const [isExpanded, setIsExpanded] = React.useState(true);

    if (!data) return null;

    return (
        <div className="my-4 glass rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
            {/* Header */}
            <div
                className="p-5 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-b border-white/5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-500/20 rounded-2xl flex items-center justify-center text-green-400 shadow-inner">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <h4 className="font-bold text-lg text-gray-100">Growth Strategy</h4>
                        <p className="text-[10px] text-green-400/70 uppercase tracking-[0.2em] font-black">Market Intelligence</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-[10px] font-bold text-green-400">
                        EST: {data.estimated_roi.includes('₹') ? data.estimated_roi : `₹${data.estimated_roi}`}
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
                        <div className="p-6 space-y-8">
                            {/* Strategy Overview */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-xs font-bold text-text-secondary uppercase tracking-widest">
                                    <Target size={14} className="text-green-500" />
                                    <span>Core Strategy</span>
                                </div>
                                <p className="text-sm leading-relaxed text-gray-300 bg-white/5 p-4 rounded-2xl border border-white/5">
                                    {data.strategy_overview}
                                </p>
                            </div>

                            {/* Target Segments & Leads Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Target Segments */}
                                <div className="space-y-4">
                                    <h5 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-1">Top Segments</h5>
                                    <div className="space-y-3">
                                        {(data.target_segments || []).map((seg, i) => (
                                            <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-green-500/30 transition-all group">
                                                <h6 className="font-bold text-sm text-green-400 mb-2 flex items-center gap-2">
                                                    <CheckCircle2 size={14} /> {seg.name}
                                                </h6>
                                                <div className="space-y-2">
                                                    <div className="flex flex-wrap gap-1">
                                                        {seg.pain_points.map((p, j) => (
                                                            <span key={j} className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 text-gray-400 border border-white/5">
                                                                {p}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <p className="text-[11px] text-gray-400 italic">"{seg.value_prop}"</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Hot Leads / Personas */}
                                <div className="space-y-4">
                                    <h5 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-1">Prospect Personas</h5>
                                    <div className="space-y-3">
                                        {(data.leads || []).map((lead, i) => (
                                            <div key={i} className="p-4 rounded-2xl bg-[#0F0F15] border border-white/5 flex gap-4 items-start">
                                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                                    <Target size={18} />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-bold text-sm text-gray-100 truncate">{lead.company}</p>
                                                    <p className="text-[10px] text-text-secondary mb-2">{lead.role}</p>
                                                    <div className="flex items-center gap-2 text-[10px] text-green-400 font-medium">
                                                        <ArrowRight size={10} /> {lead.angle}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Objection Handling & Closing Tactics */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Objection Handling */}
                                {data.objection_handling && data.objection_handling.length > 0 && (
                                    <div className="space-y-4">
                                        <h5 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-1">Objection Handling</h5>
                                        <div className="space-y-3">
                                            {data.objection_handling.map((obj, i) => (
                                                <div key={i} className="p-4 rounded-2xl bg-red-400/5 border border-red-400/10 space-y-2">
                                                    <p className="text-xs font-bold text-red-300">Q: {obj.objection}</p>
                                                    <p className="text-xs text-gray-300">A: {obj.response}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Closing Tactics */}
                                {data.closing_tactics && data.closing_tactics.length > 0 && (
                                    <div className="space-y-4">
                                        <h5 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-1">Closing Tactics</h5>
                                        <div className="grid grid-cols-1 gap-2">
                                            {data.closing_tactics.map((tactic, i) => (
                                                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 text-xs text-blue-300 font-medium">
                                                    <Zap size={14} className="shrink-0" />
                                                    {tactic}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Outreach Channels */}
                            <div className="flex flex-wrap gap-2">
                                {(data.outreach_channels || []).map((ch, i) => (
                                    <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-green-500/5 border border-green-500/10 text-[10px] font-bold text-green-500 uppercase tracking-wider">
                                        <MessageSquare size={12} /> {ch}
                                    </div>
                                ))}
                            </div>

                            {/* Sample Script */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-xs font-bold text-text-secondary uppercase tracking-widest">
                                    <MessageSquare size={14} className="text-green-500" />
                                    <span>Recommended Hook</span>
                                </div>
                                <div className="relative group">
                                    <pre className="text-xs text-green-300 font-mono bg-black/40 p-5 rounded-2xl border border-white/5 whitespace-pre-wrap leading-relaxed shadow-inner">
                                        {data.sample_script}
                                    </pre>
                                    <button
                                        onClick={() => navigator.clipboard.writeText(data.sample_script)}
                                        className="absolute top-3 right-3 p-2 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <CheckCircle2 size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
