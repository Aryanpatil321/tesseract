'use client';

import { SimulationResult } from '@/lib/types/chat.types';
import { AlertTriangle, TrendingUp, Zap } from 'lucide-react';

export function SimulationResultCard({ result }: { result: SimulationResult }) {
    return (
        <div className="my-4 glass p-6 rounded-2xl border border-border bg-gradient-to-br from-cyan-500/5 to-transparent">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center text-cyan-400">
                    <Zap size={20} />
                </div>
                <div>
                    <h4 className="font-bold text-sm">Simulation Outcome</h4>
                    <p className="text-[10px] text-text-secondary uppercase tracking-widest">{result.scenario}</p>
                </div>
            </div>

            <p className="text-sm leading-relaxed mb-6">
                {result.outcome}
            </p>

            <div className="grid grid-cols-2 gap-4">
                {result.projections.map((proj, i) => (
                    <div key={i} className="bg-muted/50 p-3 rounded-xl border border-border">
                        <p className="text-[10px] text-text-secondary mb-1">{proj.label}</p>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold">${proj.value.toLocaleString()}</span>
                            <TrendingUp size={14} className="text-green-500" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                    <AlertTriangle size={14} className="text-yellow-500" />
                    Risk Score: <span className="text-white font-bold">{result.riskScore}/10</span>
                </div>
                <button className="text-xs text-cyan-400 font-bold hover:underline">Download Detail</button>
            </div>
        </div>
    );
}
