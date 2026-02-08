import { useState } from 'react';
import { Mail, Calendar, CheckSquare, ChevronDown, ChevronUp, Send, Loader2, Download } from 'lucide-react';
import { brainApi } from '@/lib/api/brain';

interface MeetingAnalysisData {
    summary: string;
    action_items: { description: string; assignee: string; priority: string }[];
    email_drafts: { to: string; subject: string; body: string }[];
    calendar_events: { title: string; start_time: string; duration_minutes: number; attendees: string[] }[];
}

export function MeetingAnalysisCard({ data }: { data: MeetingAnalysisData }) {
    const [sendingEmail, setSendingEmail] = useState<number | null>(null);
    const [scheduling, setScheduling] = useState<number | null>(null);
    const [expanded, setExpanded] = useState(true);

    if (!data) return null;

    const handleSendEmail = async (email: any, index: number) => {
        setSendingEmail(index);
        try {
            await brainApi.sendEmail(email);
            alert(`Email sent to ${email.to}`);
        } catch (e) {
            alert('Failed to send email');
        } finally {
            setSendingEmail(null);
        }
    };

    const handleSchedule = async (event: any, index: number) => {
        setScheduling(index);
        try {
            const result = await brainApi.scheduleMeeting(event);
            // Download ICS
            const blob = new Blob([result.ics_content], { type: 'text/calendar' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${event.title.replace(/\s+/g, '_')}.ics`;
            a.click();
            alert('Meeting invite generated & downloaded');
        } catch (e) {
            alert('Failed to schedule meeting');
        } finally {
            setScheduling(null);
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
                {expanded ? <ChevronUp size={16} className="text-text-secondary" /> : <ChevronDown size={16} className="text-text-secondary" />}
            </div>

            {expanded && (
                <div className="p-5 space-y-6">
                    {/* Summary */}
                    <div className="space-y-2">
                        <h5 className="text-xs font-bold text-text-secondary uppercase">Summary</h5>
                        <p className="text-sm leading-relaxed text-gray-200">{data.summary}</p>
                    </div>

                    {/* Action Items */}
                    {data.action_items?.length > 0 && (
                        <div className="space-y-3">
                            <h5 className="text-xs font-bold text-text-secondary uppercase border-b border-white/5 pb-1">Action Items</h5>
                            <ul className="space-y-2">
                                {data.action_items.map((item, i) => (
                                    <li key={i} className="flex gap-3 items-start p-2 rounded-lg hover:bg-white/5">
                                        <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${item.priority === 'high' ? 'bg-red-500' : 'bg-blue-500'}`} />
                                        <div className="flex-1">
                                            <p className="text-sm text-gray-200">{item.description}</p>
                                            <p className="text-xs text-text-secondary mt-0.5">Assignee: {item.assignee}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Emails */}
                    {data.email_drafts?.length > 0 && (
                        <div className="space-y-3">
                            <h5 className="text-xs font-bold text-text-secondary uppercase border-b border-white/5 pb-1 flex items-center gap-2">
                                <Mail size={14} /> Email Drafts
                            </h5>
                            <div className="grid gap-3">
                                {data.email_drafts.map((email, i) => (
                                    <div key={i} className="p-3 bg-[#13131A] rounded-xl border border-white/5 space-y-2">
                                        <div className="flex justify-between items-start">
                                            <div className="text-xs text-text-secondary">To: <span className="text-gray-300">{email.to}</span></div>
                                            <button
                                                onClick={() => handleSendEmail(email, i)}
                                                disabled={sendingEmail === i}
                                                className="p-1.5 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors disabled:opacity-50"
                                                title="Send Email"
                                            >
                                                {sendingEmail === i ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                                            </button>
                                        </div>
                                        <p className="text-sm font-medium text-gray-200">{email.subject}</p>
                                        <p className="text-xs text-text-secondary line-clamp-3 italic">"{email.body}"</p>

                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Calendar */}
                    {data.calendar_events?.length > 0 && (
                        <div className="space-y-3">
                            <h5 className="text-xs font-bold text-text-secondary uppercase border-b border-white/5 pb-1 flex items-center gap-2">
                                <Calendar size={14} /> Suggested Meetings
                            </h5>
                            <div className="grid gap-3">
                                {data.calendar_events.map((event, i) => (
                                    <div key={i} className="p-3 bg-[#13131A] rounded-xl border border-white/5 space-y-2">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-sm font-medium text-gray-200">{event.title}</p>
                                                <p className="text-xs text-text-secondary">{new Date(event.start_time).toLocaleString()} ({event.duration_minutes} min)</p>
                                            </div>
                                            <button
                                                onClick={() => handleSchedule(event, i)}
                                                disabled={scheduling === i}
                                                className="p-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-colors disabled:opacity-50"
                                                title="Add to Calendar"
                                            >
                                                {scheduling === i ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                                            </button>
                                        </div>
                                        <p className="text-xs text-text-secondary">Attendees: {event.attendees.join(', ')}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
