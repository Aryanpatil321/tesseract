'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, MessageSquare } from 'lucide-react';
import { useUIStore } from '@/lib/stores/uiStore';
import { useDashboardStore } from '@/lib/stores/dashboardStore';
import { useRouter } from 'next/navigation';
import { useChatStore } from '@/lib/stores/chatStore';
import { ChatMode } from '@/lib/types/chat.types';

export function AlertDetailModal({ alertId }: { alertId: string }) {
    const { activeModal, setActiveModal } = useUIStore();
    const alert = useDashboardStore(state => state.alerts.find(a => `alert-${a.id}` === alertId));
    const router = useRouter();
    const { setActiveMode, setPendingMessage } = useChatStore();

    if (!alert) return null;

    const handleAction = () => {
        setActiveModal(null);
        const mode = alert.category === 'Competitor' ? 'competitor' : 'guidance';
        setActiveMode(mode as ChatMode);
        setPendingMessage(`Analyze this alert: "${alert.title}". ${alert.description}`);
        router.push('/chat');
    };

    return (
        <AnimatePresence>
            {activeModal === alertId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setActiveModal(null)}
                        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-lg glass-dark rounded-3xl border border-border p-8 shadow-2xl"
                    >
                        <button
                            onClick={() => setActiveModal(null)}
                            className="absolute top-6 right-6 p-2 hover:bg-muted rounded-xl transition-colors"
                        >
                            <X size={20} />
                        </button>

                        <div className="mb-6">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${alert.severity === 'critical' ? 'bg-red-500/10 text-red-500' :
                                    alert.severity === 'warning' ? 'bg-yellow-500/10 text-yellow-500' :
                                        'bg-blue-500/10 text-blue-500'
                                }`}>
                                {alert.severity} • {alert.category}
                            </span>
                            <h2 className="text-2xl font-bold mt-3">{alert.title}</h2>
                            <p className="text-text-secondary mt-1">{alert.timestamp}</p>
                        </div>

                        <div className="bg-muted/50 rounded-2xl p-6 border border-border mb-8">
                            <p className="text-sm leading-relaxed text-text-primary">
                                {alert.description}
                            </p>
                            {alert.reason && (
                                <div className="mt-4 pt-4 border-t border-border/50">
                                    <p className="text-[11px] font-semibold text-yellow-400/80 uppercase tracking-wider mb-2">Why this was flagged</p>
                                    <p className="text-sm leading-relaxed text-text-secondary">
                                        {alert.reason}
                                    </p>
                                </div>
                            )}
                            <div className="mt-4 pt-4 border-t border-border/50 text-xs text-text-secondary">
                                Source: {alert.category} &middot; AI Monitor
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleAction}
                                className="flex-1 bg-primary text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                            >
                                Analyze in Chat <MessageSquare size={18} />
                            </button>
                            <button className="px-4 py-3 border border-border rounded-xl hover:bg-muted transition-colors">
                                <ExternalLink size={18} />
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
