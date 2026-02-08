'use client';

import { ArrowUpRight, Smartphone as CryptoIcon } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';
import { cn } from '@/lib/utils/cn';

interface AssetCardProps {
    label: string;
    value: string | number;
    change: number;
    trend: 'up' | 'down';
    symbol: string;
    chartData: any[];
    price?: string;
    icon?: React.ReactNode;
}

export function StatCard({ label, value, change, trend, symbol, chartData, price, icon }: AssetCardProps) {
    return (
        <div className="glass-premium p-6 rounded-[2.5rem] border border-white/5 group hover:border-primary/40 transition-all cursor-pointer relative overflow-hidden">
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center border border-white/5">
                            {icon || <CryptoIcon size={20} className="text-white" />}
                        </div>
                        <div>
                            <p className="text-[10px] text-text-secondary font-bold uppercase tracking-widest leading-tight">{label}</p>
                            <h4 className="text-sm font-bold text-white">{symbol}</h4>
                        </div>
                    </div>
                    <button className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-text-secondary hover:text-white hover:bg-white/5 transition-all">
                        <ArrowUpRight size={16} />
                    </button>
                </div>

                <div className="mb-2">
                    <p className="text-[10px] text-text-secondary font-medium lowercase">Reward Rate</p>
                    <div className="flex items-end gap-2">
                        <h3 className="text-2xl font-bold text-white">{value}</h3>
                        <div className={cn(
                            "flex items-center text-[10px] font-bold mb-1",
                            trend === 'up' ? "text-green-500" : "text-red-500"
                        )}>
                            {trend === 'up' ? '●' : '●'} {change}%
                        </div>
                    </div>
                </div>

                {price && (
                    <p className="text-[10px] text-text-secondary font-bold absolute bottom-6 right-6">{price}</p>
                )}
            </div>

            <div className="absolute inset-x-0 bottom-0 h-24 -mb-2 opacity-50 pointer-events-none">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id={`gradient-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={trend === 'up' ? '#8b5cf6' : '#ec4899'} stopOpacity={0.4} />
                                <stop offset="100%" stopColor={trend === 'up' ? '#8b5cf6' : '#ec4899'} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke={trend === 'up' ? '#8b5cf6' : '#ec4899'}
                            strokeWidth={2}
                            fill={`url(#gradient-${symbol})`}
                            isAnimationActive={false}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
