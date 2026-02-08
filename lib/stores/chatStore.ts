import { create } from 'zustand';
import { ChatMode, Message, ChatSession } from '../types/chat.types';
import { brainApi } from '../api/brain';
import { useDashboardStore } from './dashboardStore';

// Modes that modify backend data and should trigger a dashboard refresh
const DASHBOARD_AFFECTING_MODES: ChatMode[] = [
    'idea-lab', 'task-recommendation', 'execution', 'simulation',
];

// ─── All available modes ────────────────────────────────────────────────────
const ALL_MODES: ChatMode[] = [
    'guidance', 'competitor', 'weekly-report', 'task-recommendation',
    'sales', 'simulation', 'idea-lab', 'execution',
];

/** Build an empty Record keyed by every ChatMode */
function emptyModeMap<T>(value: () => T): Record<ChatMode, T> {
    return Object.fromEntries(ALL_MODES.map(m => [m, value()])) as Record<ChatMode, T>;
}

// ─── Store shape ────────────────────────────────────────────────────────────
interface ChatStore {
    activeMode: ChatMode;

    /** Messages separated per mode — each mode has its own conversation */
    messagesByMode: Record<ChatMode, Message[]>;

    /** Per-mode session id (so each mode auto-saves independently) */
    sessionByMode: Record<ChatMode, string | null>;

    /** Saved sessions from backend (all modes) */
    history: ChatSession[];

    isTyping: boolean;
    error: string | null;
    backendOnline: boolean;
    pendingMessage: string | null;

    // ── Actions ──
    setActiveMode: (mode: ChatMode) => void;
    setPendingMessage: (msg: string | null) => void;
    addMessage: (msg: Message) => void;
    setTyping: (status: boolean) => void;
    clearChat: () => void;
    sendMessage: (input: string) => Promise<void>;
    checkBackendHealth: () => Promise<void>;
    loadHistory: () => Promise<void>;
    saveCurrentSession: () => Promise<void>;
    deleteSession: (sessionId: string) => Promise<void>;
    loadSession: (sessionId: string) => Promise<void>;
    startNewSession: () => void;
    uploadFile: (file: File) => Promise<void>;
    resetIntelligence: () => Promise<void>;
}

function generateSessionId(): string {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
}

export const useChatStore = create<ChatStore>((set, get) => ({
    activeMode: 'guidance',
    messagesByMode: emptyModeMap(() => [] as Message[]),
    sessionByMode: emptyModeMap(() => null as string | null),
    history: [],
    isTyping: false,
    error: null,
    backendOnline: false,
    pendingMessage: null,

    // ── Mode switching (auto-saves before switching) ────────────────────────
    setActiveMode: (mode) => {
        const { messagesByMode, activeMode, sessionByMode } = get();
        if (messagesByMode[activeMode].length > 0 && sessionByMode[activeMode]) {
            get().saveCurrentSession();
        }
        set({ activeMode: mode });
    },

    setPendingMessage: (msg) => set({ pendingMessage: msg }),

    addMessage: (msg) => set((state) => {
        const mode = state.activeMode;
        return {
            messagesByMode: {
                ...state.messagesByMode,
                [mode]: [...state.messagesByMode[mode], msg],
            },
        };
    }),

    setTyping: (status) => set({ isTyping: status }),

    // Clear only the active mode's conversation
    clearChat: () => set((state) => {
        const mode = state.activeMode;
        return {
            messagesByMode: {
                ...state.messagesByMode,
                [mode]: [],
            },
            sessionByMode: {
                ...state.sessionByMode,
                [mode]: null,
            },
        };
    }),

    // Start new session in the current mode only
    startNewSession: () => {
        const { messagesByMode, activeMode, sessionByMode } = get();
        if (messagesByMode[activeMode].length > 0 && sessionByMode[activeMode]) {
            get().saveCurrentSession();
        }
        set((state) => ({
            messagesByMode: {
                ...state.messagesByMode,
                [activeMode]: [],
            },
            sessionByMode: {
                ...state.sessionByMode,
                [activeMode]: generateSessionId(),
            },
        }));
    },

    checkBackendHealth: async () => {
        try {
            await brainApi.health();
            set({ backendOnline: true });
        } catch {
            set({ backendOnline: false });
        }
    },

    loadHistory: async () => {
        try {
            const res = await brainApi.getChatHistory();
            const sessions: ChatSession[] = res.sessions.map(s => ({
                id: s.id,
                title: s.title,
                mode: s.mode as ChatMode,
                lastMessage: (s.messages[s.messages.length - 1] as any)?.content?.slice(0, 60) || '',
                timestamp: s.timestamp ? new Date(s.timestamp).toLocaleString() : '',
            }));
            set({ history: sessions });
        } catch {
            // Offline — keep existing history
        }
    },

    saveCurrentSession: async () => {
        const { messagesByMode, activeMode, sessionByMode } = get();
        const msgs = messagesByMode[activeMode];
        if (msgs.length === 0) return;

        const sessionId = sessionByMode[activeMode] || generateSessionId();
        const firstUserMsg = msgs.find(m => m.role === 'user');
        const title = firstUserMsg?.content.slice(0, 50) || `${activeMode} session`;

        try {
            await brainApi.saveChatSession({
                id: sessionId,
                title,
                mode: activeMode,
                messages: msgs.map(m => ({
                    id: m.id,
                    role: m.role,
                    content: m.content,
                    mode: m.mode,
                    timestamp: m.timestamp,
                    metadata: m.metadata,
                })),
                timestamp: new Date().toISOString(),
            });
            set((state) => ({
                sessionByMode: { ...state.sessionByMode, [activeMode]: sessionId },
            }));
            await get().loadHistory();
        } catch {
            // Silent fail
        }
    },

    deleteSession: async (sessionId: string) => {
        try {
            await brainApi.deleteChatSession(sessionId);
            set((state) => ({
                history: state.history.filter(h => h.id !== sessionId),
            }));
        } catch {
            // silent
        }
    },

    loadSession: async (sessionId: string) => {
        try {
            const res = await brainApi.getChatHistory();
            const session = res.sessions.find(s => s.id === sessionId);
            if (session) {
                const mode = session.mode as ChatMode;
                const messages: Message[] = session.messages.map((m: any) => ({
                    id: m.id || Date.now().toString(),
                    role: m.role,
                    content: m.content,
                    mode: m.mode || mode,
                    timestamp: m.timestamp || session.timestamp,
                    metadata: m.metadata,
                }));
                set((state) => ({
                    activeMode: mode,
                    messagesByMode: {
                        ...state.messagesByMode,
                        [mode]: messages,
                    },
                    sessionByMode: {
                        ...state.sessionByMode,
                        [mode]: sessionId,
                    },
                }));
            }
        } catch {
            // silent
        }
    },

    sendMessage: async (input: string) => {
        const { activeMode, sessionByMode } = get();

        // Ensure we have a session id for this mode
        if (!sessionByMode[activeMode]) {
            set((state) => ({
                sessionByMode: { ...state.sessionByMode, [activeMode]: generateSessionId() },
            }));
        }

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            mode: activeMode,
            timestamp: new Date().toISOString(),
        };

        set((state) => ({
            messagesByMode: {
                ...state.messagesByMode,
                [activeMode]: [...state.messagesByMode[activeMode], userMessage],
            },
            isTyping: true,
            error: null,
        }));

        try {
            const { content, metadata } = await brainApi.sendMessage(activeMode, input);

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content,
                mode: activeMode,
                timestamp: new Date().toISOString(),
                metadata,
            };

            set((state) => ({
                messagesByMode: {
                    ...state.messagesByMode,
                    [activeMode]: [...state.messagesByMode[activeMode], aiMessage],
                },
                isTyping: false,
            }));

            // Auto-save after every AI response
            setTimeout(() => get().saveCurrentSession(), 500);

            // Refresh dashboard if this mode affects data
            if (DASHBOARD_AFFECTING_MODES.includes(activeMode)) {
                setTimeout(() => useDashboardStore.getState().fetchDashboard(), 1000);
            }
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Failed to get response';
            set({ isTyping: false, error: errorMsg });

            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `Sorry, I couldn't process that request. ${errorMsg}`,
                mode: activeMode,
                timestamp: new Date().toISOString(),
            };
            set((state) => ({
                messagesByMode: {
                    ...state.messagesByMode,
                    [activeMode]: [...state.messagesByMode[activeMode], errorMessage],
                },
            }));
        }
    },

    // Upload file (PDF or CSV)
    uploadFile: async (file: File) => {
        const { activeMode } = get();
        set({ isTyping: true });

        // Optimistic message
        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: `Uploaded file: ${file.name}`,
            mode: activeMode,
            timestamp: new Date().toISOString(),
        };
        get().addMessage(userMsg);

        try {
            let res;
            if (file.name.toLowerCase().endsWith('.pdf')) {
                res = await brainApi.uploadPdf(file);
            } else if (file.name.toLowerCase().endsWith('.csv')) {
                res = await brainApi.uploadCsv(file);
            } else if (/\.(mp3|wav|m4a|mp4|mpeg|mpga|webm)$/i.test(file.name)) {
                res = await brainApi.uploadAudio(file);
            } else {
                throw new Error('Unsupported file type. Allowed: PDF, CSV, Audio.');
            }

            const isAudio = /\.(mp3|wav|m4a|mp4|mpeg|mpga|webm)$/i.test(file.name);
            const content = isAudio
                ? `Successfully analyzed audio **${file.name}**.\n\nHere are the extracted insights, action items, and drafts.`
                : `Successfully uploaded **${file.name}**. \n\nI have analyzed the content and updated my knowledge base.`;

            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content,
                mode: isAudio ? 'task-recommendation' : activeMode,
                timestamp: new Date().toISOString(),
                metadata: isAudio ? res.analysis : res,
            };
            get().addMessage(aiMsg);
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Upload failed';
            const errorMsgObj: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `Failed to upload file. ${errorMsg}`,
                mode: activeMode,
                timestamp: new Date().toISOString(),
            };
            get().addMessage(errorMsgObj);
        } finally {
            set({ isTyping: false });
            get().saveCurrentSession();
        }
    },

    // Reset intelligence (sync state)
    resetIntelligence: async () => {
        set({ isTyping: true });
        try {
            await brainApi.syncState();
            await brainApi.processAndStore(); // Run full cycle

            const msg: Message = {
                id: Date.now().toString(),
                role: 'assistant',
                content: 'I have successfully resynced with the latest data and re-run the analysis algorithms. My knowledge is now up to date.',
                mode: get().activeMode,
                timestamp: new Date().toISOString(),
            };
            get().addMessage(msg);
        } catch (err) {
            const msg: Message = {
                id: Date.now().toString(),
                role: 'assistant',
                content: 'Failed to reset intelligence. Please ensure the backend is running.',
                mode: get().activeMode,
                timestamp: new Date().toISOString(),
            };
            get().addMessage(msg);
        } finally {
            set({ isTyping: false });
        }
    },
}));
