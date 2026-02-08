'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { useChatStore } from '@/lib/stores/chatStore';
import { ChatMode } from '@/lib/types/chat.types';
import {
    Send, Sparkles, Target, TrendingUp, Users, Zap, Brain, Lightbulb,
    Plus, Trash2, Paperclip, RefreshCw, X, FileText
} from 'lucide-react';
import { CompetitorAnalysisCard } from '@/components/chat/CompetitorComparisonTable';
import { WeeklyReportCard } from '@/components/chat/WeeklyReportCard';
import { MeetingAnalysisCard } from '@/components/chat/MeetingAnalysisCard';
import { SimulationResultCard } from '@/components/chat/SimulationResultCard';
import { TaskApprovalCard } from '@/components/chat/TaskApprovalCard';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const modes: { id: ChatMode; label: string; icon: React.ReactNode; color: string; description: string }[] = [
    { id: 'guidance', label: 'Guidance', icon: <Sparkles size={16} />, color: 'bg-purple-500/10 text-purple-500 border-purple-500/30', description: 'Strategic advice & Q&A' },
    { id: 'competitor', label: 'Competitors', icon: <Target size={16} />, color: 'bg-red-500/10 text-red-500 border-red-500/30', description: 'Competitor analysis' },
    { id: 'weekly-report', label: 'Reports', icon: <TrendingUp size={16} />, color: 'bg-blue-500/10 text-blue-500 border-blue-500/30', description: 'Weekly summaries' },
    { id: 'task-recommendation', label: 'Tasks', icon: <Zap size={16} />, color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30', description: 'Action items' },
    { id: 'sales', label: 'Sales', icon: <Users size={16} />, color: 'bg-green-500/10 text-green-500 border-green-500/30', description: 'Sales strategy' },
    { id: 'simulation', label: 'Simulate', icon: <Brain size={16} />, color: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/30', description: 'Scenario simulation' },
    { id: 'idea-lab', label: 'Idea Lab', icon: <Lightbulb size={16} />, color: 'bg-orange-500/10 text-orange-500 border-orange-500/30', description: 'Feasibility analysis' },
];

const MODE_LABELS: Record<ChatMode, { short: string; dot: string }> = {
    'guidance': { short: 'Guide', dot: 'bg-purple-500' },
    'competitor': { short: 'Comp', dot: 'bg-red-500' },
    'weekly-report': { short: 'Report', dot: 'bg-blue-500' },
    'task-recommendation': { short: 'Task', dot: 'bg-yellow-500' },
    'sales': { short: 'Sales', dot: 'bg-green-500' },
    'simulation': { short: 'Sim', dot: 'bg-cyan-500' },
    'idea-lab': { short: 'Idea', dot: 'bg-orange-500' },
    'execution': { short: 'Exec', dot: 'bg-pink-500' },
};

export default function ChatPage() {
    const {
        activeMode, messagesByMode, history, isTyping, backendOnline, pendingMessage,
        setActiveMode, sendMessage, checkBackendHealth,
        loadHistory, startNewSession, loadSession, deleteSession, clearChat,
        uploadFile, resetIntelligence, setPendingMessage
    } = useChatStore();

    const messages = messagesByMode[activeMode] ?? [];
    const modeHistory = history.filter(s => s.mode === activeMode);
    const otherHistory = history.filter(s => s.mode !== activeMode);

    const [input, setInput] = React.useState('');
    const [file, setFile] = React.useState<File | null>(null);
    const messagesEndRef = React.useRef<HTMLDivElement>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const processedMessageRef = React.useRef<string | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    React.useEffect(scrollToBottom, [messages, isTyping]);

    React.useEffect(() => {
        checkBackendHealth();
        loadHistory();
    }, [checkBackendHealth, loadHistory]);

    // Handle pending messages (e.g. from Dashboard "Analyze in Chat")
    React.useEffect(() => {
        if (pendingMessage) {
            // Prevent double-sending in Strict Mode or if component remounts
            if (processedMessageRef.current !== pendingMessage) {
                processedMessageRef.current = pendingMessage;
                sendMessage(pendingMessage);
                setPendingMessage(null);
            }
        } else {
            // Reset ref when message is cleared to allow same message again later
            processedMessageRef.current = null;
        }
    }, [pendingMessage, setPendingMessage, sendMessage]);

    const handleSend = async () => {
        if ((!input.trim() && !file) || isTyping) return;

        if (file) {
            await uploadFile(file);
            setFile(null);
        }

        if (input.trim()) {
            const userInput = input;
            setInput('');
            await sendMessage(userInput);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setFile(e.target.files[0]);
        }
    };

    return (
        <Layout>
            <div className="flex gap-6 h-[calc(100vh-180px)]">
                {/* Chat History Sidebar */}
                <div className="w-64 shrink-0 glass-dark rounded-2xl border border-border p-4 flex flex-col">
                    <div className='space-y-2 mb-4'>
                        <button
                            onClick={() => { clearChat(); startNewSession(); }}
                            className="flex items-center gap-2 w-full px-3 py-2 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                        >
                            <Plus size={16} /> New Chat
                        </button>
                        <button
                            onClick={resetIntelligence}
                            disabled={isTyping}
                            className="flex items-center gap-2 w-full px-3 py-2 bg-muted/30 text-text-secondary rounded-xl text-xs font-medium hover:bg-muted/50 transition-colors"
                            title="Sync state and re-run analysis"
                        >
                            <RefreshCw size={14} className={isTyping ? 'animate-spin' : ''} /> Reset Intelligence
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                        {modeHistory.length === 0 && otherHistory.length === 0 && (
                            <div className="text-center py-8 opacity-50">
                                <FileText size={24} className="mx-auto mb-2 text-muted-foreground" />
                                <p className="text-xs">No saved chats</p>
                            </div>
                        )}

                        {modeHistory.length > 0 && (
                            <div className="mb-2">
                                <p className="text-[10px] text-text-secondary font-bold uppercase tracking-wider px-2 mb-2">Current Mode</p>
                                {modeHistory.map(session => (
                                    <div
                                        key={session.id}
                                        className="group flex items-center gap-2 p-2 rounded-xl hover:bg-muted/40 cursor-pointer transition-colors"
                                    >
                                        <button
                                            onClick={() => loadSession(session.id)}
                                            className="flex-1 text-left min-w-0"
                                        >
                                            <p className="text-xs font-medium truncate text-text-primary">{session.title}</p>
                                            <p className="text-[10px] text-text-secondary truncate">{session.timestamp}</p>
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); deleteSession(session.id); }}
                                            className="opacity-0 group-hover:opacity-100 text-text-secondary hover:text-red-400 transition-all shrink-0 p-1 rounded-md hover:bg-muted"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {otherHistory.length > 0 && (
                            <div>
                                <div className="border-t border-border/50 my-2" />
                                <p className="text-[10px] text-text-secondary font-bold uppercase tracking-wider px-2 mb-2">History</p>
                                {otherHistory.map(session => (
                                    <div
                                        key={session.id}
                                        className="group flex items-center gap-2 p-2 rounded-xl hover:bg-muted/30 cursor-pointer transition-colors opacity-70 hover:opacity-100"
                                    >
                                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${MODE_LABELS[session.mode]?.dot || 'bg-gray-500'}`} />
                                        <button
                                            onClick={() => loadSession(session.id)}
                                            className="flex-1 text-left min-w-0"
                                        >
                                            <p className="text-xs font-medium truncate text-text-primary">{session.title}</p>
                                            <p className="text-[10px] text-text-secondary truncate">
                                                <span className="font-bold">{MODE_LABELS[session.mode]?.short}</span> · {session.timestamp}
                                            </p>
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); deleteSession(session.id); }}
                                            className="opacity-0 group-hover:opacity-100 text-text-secondary hover:text-red-400 transition-all shrink-0 p-1"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Chat Area */}
                <div className="flex flex-col flex-1 min-w-0">
                    {/* Mode Selector */}
                    <div className="flex gap-2 mb-4 overflow-x-auto pb-1 no-scrollbar">
                        {modes.map(mode => (
                            <button
                                key={mode.id}
                                onClick={() => setActiveMode(mode.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold whitespace-nowrap transition-all ${activeMode === mode.id
                                    ? `${mode.color} ring-1 ring-inset`
                                    : 'bg-glass border-border/50 text-text-secondary hover:bg-muted/30 hover:text-text-primary'
                                    }`}
                            >
                                {mode.icon} {mode.label}
                            </button>
                        ))}
                    </div>

                    {/* Chat Window */}
                    <div className="flex-1 w-full glass-dark rounded-3xl border border-border/50 overflow-hidden flex flex-col relative shadow-2xl shadow-black/20">
                        {/* Header status */}
                        <div className="absolute top-4 right-6 z-10">
                            <div className={`flex items-center gap-2 text-[10px] font-bold px-3 py-1 bg-black/20 backdrop-blur-md rounded-full border border-white/5 ${backendOnline ? 'text-green-400' : 'text-red-400'}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${backendOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                                {backendOnline ? 'BRAIN ONLINE' : 'BRAIN OFFLINE'}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth custom-scrollbar">
                            {messages.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                                    <motion.div
                                        initial={{ scale: 0.9, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        className="w-20 h-20 bg-gradient-to-tr from-primary/20 to-purple-500/20 rounded-3xl flex items-center justify-center mb-6 shadow-inner border border-white/5"
                                    >
                                        {modes.find(m => m.id === activeMode)?.icon || <Sparkles className="text-primary" size={40} />}
                                    </motion.div>
                                    <h3 className="text-2xl font-bold mb-3 text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60">
                                        {modes.find(m => m.id === activeMode)?.label} Mode
                                    </h3>
                                    <p className="text-text-secondary max-w-md text-sm leading-relaxed mb-8">
                                        {modes.find(m => m.id === activeMode)?.description}
                                    </p>

                                    {/* Quick starters */}
                                    {activeMode === 'guidance' && (
                                        <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
                                            {['Analyze my revenue trends', 'How can I reduce churn?', 'Identify market gaps', 'Summarize recent performance'].map((q) => (
                                                <button
                                                    key={q}
                                                    onClick={() => { setInput(q); handleSend(); }}
                                                    className="text-xs text-left p-3 rounded-xl bg-muted/20 hover:bg-muted/40 border border-white/5 hover:border-primary/30 transition-all text-text-secondary hover:text-primary"
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {activeMode === 'sales' && (
                                        <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
                                            {['How can we improve sales performance?', 'Analyze our sales funnel', 'Suggest pricing optimizations', 'What strategies can reduce churn?'].map((q) => (
                                                <button
                                                    key={q}
                                                    onClick={() => { setInput(q); handleSend(); }}
                                                    className="text-xs text-left p-3 rounded-xl bg-muted/20 hover:bg-muted/40 border border-white/5 hover:border-green-500/30 transition-all text-text-secondary hover:text-green-400"
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {activeMode === 'idea-lab' && (
                                        <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
                                            {['Evaluate this app idea', 'Forecast startup costs for a cafe', 'Analyze risks for a SaaS product', 'Feasibility of a subscription box'].map((q) => (
                                                <button
                                                    key={q}
                                                    onClick={() => { setInput(q); handleSend(); }}
                                                    className="text-xs text-left p-3 rounded-xl bg-muted/20 hover:bg-muted/40 border border-white/5 hover:border-orange-500/30 transition-all text-text-secondary hover:text-orange-400"
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {activeMode === 'competitor' && (
                                        <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
                                            {['Analyze competitor X', 'Compare pricing models', 'Identify market leaders', 'SWOT analysis of major rival'].map((q) => (
                                                <button
                                                    key={q}
                                                    onClick={() => { setInput(q); handleSend(); }}
                                                    className="text-xs text-left p-3 rounded-xl bg-muted/20 hover:bg-muted/40 border border-white/5 hover:border-red-500/30 transition-all text-text-secondary hover:text-red-400"
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {activeMode === 'weekly-report' && (
                                        <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
                                            {['Generate this week\'s summary', 'Highlight key achievements', 'List pending concerns', 'Draft executive overview'].map((q) => (
                                                <button
                                                    key={q}
                                                    onClick={() => { setInput(q); handleSend(); }}
                                                    className="text-xs text-left p-3 rounded-xl bg-muted/20 hover:bg-muted/40 border border-white/5 hover:border-blue-500/30 transition-all text-text-secondary hover:text-blue-400"
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {activeMode === 'task-recommendation' && (
                                        <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
                                            {['Suggest tasks for today', 'Prioritize my backlog', 'Identify blockers', 'Draft follow-up emails'].map((q) => (
                                                <button
                                                    key={q}
                                                    onClick={() => { setInput(q); handleSend(); }}
                                                    className="text-xs text-left p-3 rounded-xl bg-muted/20 hover:bg-muted/40 border border-white/5 hover:border-yellow-500/30 transition-all text-text-secondary hover:text-yellow-400"
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {activeMode === 'simulation' && (
                                        <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
                                            {['Simulate a 10% price increase', 'Scenario: Competitor lowers prices', 'Impact of hiring 5 new sales reps', 'What if churn doubles?'].map((q) => (
                                                <button
                                                    key={q}
                                                    onClick={() => { setInput(q); handleSend(); }}
                                                    className="text-xs text-left p-3 rounded-xl bg-muted/20 hover:bg-muted/40 border border-white/5 hover:border-cyan-500/30 transition-all text-text-secondary hover:text-cyan-400"
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {activeMode === 'execution' && (
                                        <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
                                            {['Execute pending tasks', 'Run daily standup', 'Send approved emails', 'Update project status'].map((q) => (
                                                <button
                                                    key={q}
                                                    onClick={() => { setInput(q); handleSend(); }}
                                                    className="text-xs text-left p-3 rounded-xl bg-muted/20 hover:bg-muted/40 border border-white/5 hover:border-pink-500/30 transition-all text-text-secondary hover:text-pink-400"
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                        <div className={`px-5 py-4 rounded-2xl text-sm leading-7 shadow-sm ${msg.role === 'user'
                                            ? 'bg-primary text-white rounded-tr-sm'
                                            : 'bg-[#1A1A24] border border-white/5 text-gray-100 rounded-tl-sm'
                                            }`}>
                                            {msg.role === 'user' ? (
                                                <p>{msg.content}</p>
                                            ) : (
                                                <div className="markdown-content">
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                        {msg.content}
                                                    </ReactMarkdown>
                                                </div>
                                            )}
                                        </div>

                                        {/* Metadata Cards */}
                                        {msg.role === 'assistant' && msg.mode === 'competitor' && msg.metadata && (
                                            <div className="mt-3 w-full max-w-2xl text-left">
                                                <CompetitorAnalysisCard
                                                    data={[{
                                                        name: msg.metadata.competitor_overview ? msg.metadata.competitor_overview.split(' ')[0] : (msg.metadata.competitor || 'Competitor'),
                                                        offering: msg.metadata.analysis || 'Analysis available',
                                                        strategy: 'N/A', // Deprecated field
                                                        pricing: 'N/A', // Deprecated field
                                                        analysis: msg.metadata.analysis,
                                                        competitor_overview: msg.metadata.competitor_overview,
                                                        strengths: msg.metadata.strengths,
                                                        weaknesses: msg.metadata.weaknesses,
                                                        opportunities: msg.metadata.opportunities,
                                                        threats: msg.metadata.threats,
                                                        recommendations: msg.metadata.recommendations
                                                    }]}
                                                />
                                            </div>
                                        )}

                                        {msg.role === 'assistant' && msg.mode === 'weekly-report' && msg.metadata && (
                                            <div className="mt-3 w-full max-w-2xl text-left">
                                                <WeeklyReportCard data={msg.metadata} />
                                            </div>
                                        )}

                                        {msg.role === 'assistant' && msg.mode === 'simulation' && msg.metadata && msg.metadata.is_simulation !== false && (
                                            <div className="mt-3">
                                                <SimulationResultCard
                                                    result={{
                                                        scenario: msg.metadata.expected_outcome ? 'Scenario Analysis' : 'Simulation',
                                                        outcome: msg.metadata.expected_outcome || 'Analysis Complete',
                                                        riskScore: msg.metadata.confidence ? (parseInt(msg.metadata.confidence) / 10 || 5) : 3,
                                                        projections: msg.metadata.projections?.map((p: any) => ({
                                                            label: p.label,
                                                            value: p.amount,
                                                        })) || [],
                                                    }}
                                                />
                                            </div>
                                        )}

                                        {msg.role === 'assistant' && msg.mode === 'task-recommendation' && msg.metadata?.tasks?.[0] && (
                                            <div className="mt-3">
                                                <TaskApprovalCard
                                                    type="email"
                                                    title={msg.metadata.tasks[0].title || 'Recommended Task'}
                                                    taskId={msg.metadata.tasks[0].id}
                                                    details={{
                                                        to: msg.metadata.tasks[0].recipient || 'team@company.com',
                                                        subject: msg.metadata.tasks[0].title || 'Action Required',
                                                        body: msg.metadata.tasks[0].description || 'Please review.',
                                                    }}
                                                />
                                            </div>
                                        )}

                                        {msg.role === 'assistant' && msg.mode === 'task-recommendation' && msg.metadata?.action_items && (
                                            <div className="mt-3 w-full max-w-2xl text-left">
                                                <MeetingAnalysisCard data={msg.metadata} />
                                            </div>
                                        )}

                                        <span className="text-[10px] text-text-secondary mt-1 px-1 opacity-50">
                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}

                            {isTyping && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex justify-start w-full"
                                >
                                    <div className="bg-[#1A1A24] border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                                        <div className="flex gap-1.5">
                                            <span className="w-1.5 h-1.5 bg-text-secondary/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                            <span className="w-1.5 h-1.5 bg-text-secondary/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                            <span className="w-1.5 h-1.5 bg-text-secondary/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-glass border-t border-border/50">
                            <AnimatePresence>
                                {file && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="flex items-center gap-2 mb-3 bg-primary/10 text-primary border border-primary/20 px-3 py-2 rounded-xl text-xs w-fit"
                                    >
                                        <FileText size={14} />
                                        <span className="font-medium truncate max-w-[200px]">{file.name}</span>
                                        <button onClick={() => setFile(null)} className="hover:text-red-400 ml-2"><X size={14} /></button>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="flex items-end gap-3 bg-[#13131A] rounded-2xl p-2 border border-white/5 shadow-inner focus-within:border-primary/50 transition-colors">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    className="hidden"
                                    accept=".pdf,.csv,.mp3,.wav,.m4a,.mp4,.mpeg,.mpga,.webm"
                                />
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-2.5 text-text-secondary hover:text-white hover:bg-white/5 rounded-xl transition-colors shrink-0"
                                    title="Attach PDF, CSV, or Audio"
                                >
                                    <Paperclip size={20} />
                                </button>

                                <textarea
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSend();
                                        }
                                    }}
                                    placeholder={`Message ${modes.find(m => m.id === activeMode)?.label} mode...`}
                                    className="flex-1 bg-transparent outline-none text-sm resize-none py-3 max-h-32 min-h-[44px] custom-scrollbar"
                                    rows={1}
                                    disabled={isTyping}
                                />

                                <button
                                    onClick={handleSend}
                                    disabled={(!input.trim() && !file) || isTyping}
                                    className="p-2.5 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20 shrink-0"
                                >
                                    <Send size={18} className={isTyping ? 'opacity-0' : 'opacity-100'} />
                                    {isTyping && <div className="absolute inset-0 flex items-center justify-center"><RefreshCw size={18} className="animate-spin" /></div>}
                                </button>
                            </div>
                            <div className="text-[10px] text-text-secondary mt-2 text-center opacity-60">
                                AI can make mistakes. Review generated insights.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
