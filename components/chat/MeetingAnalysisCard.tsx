import { useState } from 'react';
import { Mail, Calendar, CheckSquare, ChevronDown, ChevronUp, Send, Loader2, Download, Rocket, Zap, CheckCircle2, Clock } from 'lucide-react';
import { brainApi } from '@/lib/api/brain';

interface MeetingAnalysisData {
    summary: string;
    action_items: { description: string; assignee: string; priority: string }[];
    email_drafts: { to: string; subject: string; body: string }[];
    calendar_events: { title: string; start_time: string; duration_minutes: number; attendees: string[] }[];
    strategy_insights?: {
        market_gaps: string[];
        competitive_moats: string[];
        key_decisions: string[];
        summary_update: string;
    };
}

export function MeetingAnalysisCard({ data }: { data: MeetingAnalysisData }) {
    const [sendingEmail, setSendingEmail] = useState<number | null>(null);
    const [scheduling, setScheduling] = useState<number | null>(null);
    const [processingAll, setProcessingAll] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const [synced, setSynced] = useState(false);
    const [expanded, setExpanded] = useState(true);

    if (!data) return null;

    const handleSendEmail = async (email: any, index: number) => {
        setSendingEmail(index);
        try {
            await brainApi.sendEmail(email);
            // alert(`Email sent to ${email.to}`);
        } catch (e) {
            console.error('Failed to send email', e);
        } finally {
            setSendingEmail(null);
        }
    };

    const handleSchedule = async (event: any, index: number) => {
        setScheduling(index);
        try {
            const result = await brainApi.scheduleMeeting(event);
            const blob = new Blob([result.ics_content], { type: 'text/calendar' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${event.title.replace(/\s+/g, '_')}.ics`;
            a.click();
        } catch (e) {
            console.error('Failed to schedule meeting', e);
        } finally {
            setScheduling(null);
        }
    };

    const handleProcessAll = async () => {
        setProcessingAll(true);
        try {
            await brainApi.executeMeetingBatch({
                emails: data.email_drafts || [],
                calendar: data.calendar_events || []
            });
            alert('All emails sent and calendar invites generated!');
        } catch (e) {
            alert('Batch execution failed');
        } finally {
            setProcessingAll(false);
        }
    };

    const handleSyncToBrain = async () => {
        if (!data.strategy_insights && !data.action_items) return;
        setSyncing(true);
        try {
            await brainApi.syncMeetingToState({
                ...data.strategy_insights,
                action_items: data.action_items || []
            });
            setSynced(true);
            alert('Meeting insights and tasks synced to Company Brain!');
        } catch (e) {
            alert('Failed to sync to brain');
        } finally {
            setSyncing(false);
        }
    };

    return (
        <div className="my-4 glass rounded-2xl border border-border overflow-hidden">
            <div
                className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between cursor-pointer hover:bg-white/10 transition-colors"
                onClick={() => setExpanded(!expanded)}
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center text-purple-400">
                        <CheckSquare size={20} />
                    </div>
                    <div>
                        <h4 className="font-bold text-sm text-gray-100">Meeting Intelligence</h4>
                        <p className="text-[10px] text-text-secondary uppercase tracking-widest">AI Analysis</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={(e) => { e.stopPropagation(); handleProcessAll(); }}
                        disabled={processingAll || (!data.email_drafts?.length && !data.calendar_events?.length)}
                        className="px-3 py-1.5 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                        {processingAll ? <Loader2 size={12} className="animate-spin" /> : <Rocket size={12} />}
                        Process All
                    </button>
                    {expanded ? <ChevronUp size={16} className="text-text-secondary" /> : <ChevronDown size={16} className="text-text-secondary" />}
                </div>
            </div>

            {expanded && (
                <div className="p-5 space-y-6">
                    {/* Summary */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h5 className="text-xs font-bold text-text-secondary uppercase">Analysis & Summary</h5>
                            {data.strategy_insights && (
                                <button
                                    onClick={handleSyncToBrain}
                                    disabled={syncing || synced}
                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${synced ? 'bg-green-500/20 text-green-400' : 'bg-purple-500/20 hover:bg-purple-500/30 text-purple-400'
                                        }`}
                                >
                                    {syncing ? <Loader2 size={12} className="animate-spin" /> : synced ? <CheckCircle2 size={12} /> : <Zap size={12} />}
                                    {synced ? 'Synced to Brain' : 'Sync to Brain'}
                                </button>
                            )}
                        </div>
                        <p className="text-sm leading-relaxed text-gray-200 p-4 rounded-2xl bg-white/5 border border-white/5">{data.summary}</p>
                    </div>

                    {/* Action Items */}
                    {data.action_items?.length > 0 && (
                        <div className="space-y-3">
                            <h5 className="text-xs font-bold text-text-secondary uppercase border-b border-white/5 pb-1 flex items-center gap-2">
                                <CheckSquare size={14} className="text-primary" /> Action Items
                            </h5>
                            <ul className="space-y-2">
                                {data.action_items.map((item, i) => (
                                    <li key={i} className="flex gap-4 items-start p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                                        <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${item.priority === 'high' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]'}`} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-gray-200 font-medium">{item.description}</p>
                                            <div className="flex items-center gap-2 mt-1.5">
                                                <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center text-[8px] text-primary font-bold uppercase">
                                                    {item.assignee.charAt(0)}
                                                </div>
                                                <p className="text-[10px] text-text-secondary">Assigned to <span className="text-gray-400">{item.assignee}</span></p>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Emails & Meetings Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Emails */}
                        {data.email_drafts?.length > 0 && (
                            <div className="space-y-3">
                                <h5 className="text-xs font-bold text-text-secondary uppercase border-b border-white/5 pb-1 flex items-center gap-2">
                                    <Mail size={14} className="text-blue-400" /> Email Drafts
                                </h5>
                                <div className="space-y-3">
                                    {data.email_drafts.map((email, i) => (
                                        <div key={i} className="p-4 bg-[#13131A] rounded-2xl border border-white/5 space-y-3 group hover:border-primary/20 transition-colors">
                                            <div className="flex justify-between items-center">
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-[10px] text-text-secondary uppercase font-bold">To</p>
                                                    <p className="text-xs text-blue-400 truncate">{email.to}</p>
                                                </div>
                                                <button
                                                    onClick={() => handleSendEmail(email, i)}
                                                    disabled={sendingEmail === i}
                                                    className="p-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl transition-all disabled:opacity-50"
                                                    title="Send Email"
                                                >
                                                    {sendingEmail === i ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                                                </button>
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-200">{email.subject}</p>
                                                <p className="text-[11px] text-text-secondary mt-1 italic line-clamp-2">"{email.body}"</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Calendar */}
                        {data.calendar_events?.length > 0 && (
                            <div className="space-y-3">
                                <h5 className="text-xs font-bold text-text-secondary uppercase border-b border-white/5 pb-1 flex items-center gap-2">
                                    <Calendar size={14} className="text-purple-400" /> Suggested Meetings
                                </h5>
                                <div className="space-y-3">
                                    {data.calendar_events.map((event, i) => (
                                        <div key={i} className="p-4 bg-[#13131A] rounded-2xl border border-white/5 space-y-3 group hover:border-purple-400/20 transition-colors">
                                            <div className="flex justify-between items-center">
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-[10px] text-text-secondary uppercase font-bold">Follow-up</p>
                                                    <p className="text-xs text-purple-400 truncate font-bold">{event.title}</p>
                                                </div>
                                                <button
                                                    onClick={() => handleSchedule(event, i)}
                                                    disabled={scheduling === i}
                                                    className="p-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-xl transition-all disabled:opacity-50"
                                                    title="Download Invite"
                                                >
                                                    {scheduling === i ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                                                </button>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center gap-1.5 text-[10px] text-text-secondary">
                                                    <Clock size={12} />
                                                    {new Date(event.start_time).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                                <div className="w-1 h-1 rounded-full bg-white/20" />
                                                <div className="text-[10px] text-text-secondary">{event.duration_minutes} min</div>
                                            </div>
                                            {event.attendees?.length > 0 && (
                                                <div className="flex flex-wrap gap-1">
                                                    {event.attendees.map((a, j) => (
                                                        <span key={j} className="text-[8px] px-1.5 py-0.5 rounded bg-white/5 text-gray-500">{a}</span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
