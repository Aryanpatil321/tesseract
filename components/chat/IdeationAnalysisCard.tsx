'use client';

import React from 'react';
import { IdeationData } from '@/lib/types/chat.types';
import {
    Lightbulb, ShieldAlert, DollarSign, Clock,
    CheckCircle2, ChevronDown, ChevronUp,
    Zap, Rocket, Target, Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function IdeationAnalysisCard({ data }: { data: IdeationData }) {
    const [isExpanded, setIsExpanded] = React.useState(true);

    if (!data) return null;

    const scoreColor = data.feasibility_score >= 70 ? 'text-green-400' : data.feasibility_score >= 40 ? 'text-yellow-400' : 'text-red-400';

    return (
        <div className="my-4 glass rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
            {/* Header */}
            <div
                className="p-5 bg-gradient-to-r from-orange-500/10 to-amber-500/10 border-b border-white/5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-500/20 rounded-2xl flex items-center justify-center text-orange-400 shadow-inner">
                        <Lightbulb size={24} />
                    </div>
                    <div>
                        <h4 className="font-bold text-lg text-gray-100">Idea Feasibility Analysis</h4>
                        <p className="text-[10px] text-orange-400/70 uppercase tracking-[0.2em] font-black">Startup Intelligence</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end">
                        <span className={`text-2xl font-black ${scoreColor}`}>{data.feasibility_score}</span>
                        <span className="text-[8px] text-text-secondary uppercase tracking-widest font-bold">Score</span>
                    </div>
                    <div className="w-[1px] h-8 bg-white/10" />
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
                            {/* Executive Summary & Market Gap */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-white/5 rounded-2xl p-5 border border-white/5 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-5">
                                        <Zap size={80} />
                                    </div>
                                    <h5 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] mb-3">Analysis Result</h5>
                                    <p className="text-sm leading-relaxed text-gray-200 relative z-10">{data.feasibility}</p>
                                </div>
                                {data.market_gap && (
                                    <div className="bg-blue-500/5 rounded-2xl p-5 border border-blue-500/10 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 text-blue-400">
                                            <Target size={80} />
                                        </div>
                                        <h5 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-3">Market Gap Identified</h5>
                                        <p className="text-sm leading-relaxed text-blue-100/80 relative z-10">{data.market_gap}</p>
                                    </div>
                                )}
                            </div>

                            {/* Business Model & Moat */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {data.revenue_model && (
                                    <div className="p-5 rounded-2xl bg-green-500/5 border border-green-500/10 space-y-3">
                                        <div className="flex items-center gap-2">
                                            <DollarSign size={16} className="text-green-400" />
                                            <h5 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em]">Revenue Model</h5>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm font-bold text-green-400">{data.revenue_model.model}</p>
                                            <p className="text-xs text-gray-400">{data.revenue_model.description}</p>
                                        </div>
                                    </div>
                                )}
                                {data.competitive_moat && (
                                    <div className="p-5 rounded-2xl bg-purple-500/5 border border-purple-500/10 space-y-3">
                                        <div className="flex items-center gap-2">
                                            <ShieldAlert size={16} className="text-purple-400" />
                                            <h5 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em]">Competitive Moat</h5>
                                        </div>
                                        <p className="text-xs text-purple-200/70 leading-relaxed">{data.competitive_moat}</p>
                                    </div>
                                )}
                            </div>

                            {/* Metrics & Target Persona */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="p-4 rounded-2xl bg-[#0F0F15] border border-white/5 flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                                        <DollarSign size={16} />
                                    </div>
                                    <div>
                                        <p className="text-[9px] text-text-secondary uppercase font-bold">Est. Cost</p>
                                        <p className="text-xs font-bold text-gray-100">{data.cost_estimate}</p>
                                    </div>
                                </div>
                                <div className="p-4 rounded-2xl bg-[#0F0F15] border border-white/5 flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                                        <Clock size={16} />
                                    </div>
                                    <div>
                                        <p className="text-[9px] text-text-secondary uppercase font-bold">Timeline</p>
                                        <p className="text-xs font-bold text-gray-100">{data.timeline}</p>
                                    </div>
                                </div>
                                {data.target_persona && (
                                    <div className="p-4 rounded-2xl bg-orange-500/5 border border-orange-500/10 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400">
                                            <Users size={16} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[9px] text-orange-400 uppercase font-bold truncate">{data.target_persona.name}</p>
                                            <div className="flex gap-1 overflow-x-auto no-scrollbar">
                                                {data.target_persona.traits.map((t, i) => (
                                                    <span key={i} className="text-[7px] px-1 py-0.5 rounded bg-white/5 text-gray-400 whitespace-nowrap">
                                                        {t}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Risks */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 text-[10px] font-black text-text-secondary uppercase tracking-[0.2em]">
                                        <ShieldAlert size={14} className="text-red-400" />
                                        <span>Risk Profile</span>
                                    </div>
                                    <ul className="space-y-2">
                                        {(data.risks || []).map((risk, i) => (
                                            <li key={i} className="flex gap-3 text-xs text-gray-400 p-3 rounded-xl bg-red-400/5 border border-red-400/10">
                                                <span className="text-red-400 font-bold">•</span> {risk}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Recommendations */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 text-[10px] font-black text-text-secondary uppercase tracking-[0.2em]">
                                        <CheckCircle2 size={14} className="text-green-400" />
                                        <span>Strategic Advice</span>
                                    </div>
                                    <ul className="space-y-2">
                                        {(data.recommendations || []).map((rec, i) => (
                                            <li key={i} className="flex gap-3 text-xs text-gray-300 p-3 rounded-xl bg-green-400/5 border border-green-400/10">
                                                <div className="mt-1 w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" /> {rec}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Implementation Roadmap */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-[10px] font-black text-text-secondary uppercase tracking-[0.2em]">
                                    <Rocket size={14} className="text-primary" />
                                    <span>Execution Roadmap</span>
                                </div>
                                <div className="space-y-3">
                                    {(data.next_steps || []).map((item, i) => (
                                        <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group">
                                            <div className="w-8 h-8 rounded-full border border-primary/30 flex items-center justify-center text-[10px] font-bold text-primary shrink-0 group-hover:bg-primary group-hover:text-white transition-all">
                                                {i + 1}
                                            </div>
                                            <p className="text-sm text-gray-200 flex-1">{item.step}</p>
                                            <div className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase ${item.priority === 'High' ? 'bg-red-500/20 text-red-400' :
                                                item.priority === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                                    'bg-blue-500/20 text-blue-400'
                                                }`}>
                                                {item.priority}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
