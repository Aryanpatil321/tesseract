import { create } from 'zustand';
import { Company, CompanyFile } from '../types/company.types';
import { brainApi } from '../api/brain';
import { useDashboardStore } from './dashboardStore';

interface CompanyStore {
    company: Company | null;
    isUploading: boolean;
    isSyncing: boolean;
    uploadError: string | null;
    updateCompany: (data: Partial<Company>) => void;
    addFile: (file: CompanyFile) => void;
    removeFile: (id: string) => Promise<void>;
    uploadFile: (file: File, type: 'pdf' | 'csv') => Promise<void>;
    syncToBackend: () => Promise<void>;
    loadStateFromBackend: () => Promise<void>;
}

export const useCompanyStore = create<CompanyStore>((set, get) => ({
    company: {
        id: 'c1',
        name: '',
        industry: '',
        size: '',
        uploadedFiles: []
    },
    isUploading: false,
    isSyncing: false,
    uploadError: null,

    updateCompany: (data) => set((state) => ({
        company: state.company ? { ...state.company, ...data } : null
    })),

    addFile: (file) => set((state) => ({
        company: state.company ? {
            ...state.company,
            uploadedFiles: [...state.company.uploadedFiles, file]
        } : null
    })),

    removeFile: async (id: string) => {
        const { company } = get();
        if (!company) return;

        const file = company.uploadedFiles.find(f => f.id === id);
        if (!file) return;

        // Attempt backend deletion
        try {
            await brainApi.deleteFile(file.name);
        } catch {
            // File might not exist on backend — continue removing locally
        }

        set((state) => ({
            company: state.company ? {
                ...state.company,
                uploadedFiles: state.company.uploadedFiles.filter(f => f.id !== id)
            } : null
        }));
    },

    uploadFile: async (file: File, type: 'pdf' | 'csv') => {
        set({ isUploading: true, uploadError: null });
        try {
            await (type === 'pdf'
                ? brainApi.uploadPdf(file)
                : brainApi.uploadCsv(file));

            const companyFile: CompanyFile = {
                id: Math.random().toString(36).substr(2, 9),
                name: file.name,
                type,
                size: file.size,
                uploadDate: new Date().toISOString(),
                status: 'completed',
            };

            set((state) => ({
                company: state.company ? {
                    ...state.company,
                    uploadedFiles: [...state.company.uploadedFiles, companyFile]
                } : null,
                isUploading: false,
            }));

            // Trigger dashboard refresh after successful upload
            setTimeout(() => useDashboardStore.getState().fetchDashboard(), 500);
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Upload failed';
            set({ isUploading: false, uploadError: errorMsg });

            // Still add to local state with error status
            const companyFile: CompanyFile = {
                id: Math.random().toString(36).substr(2, 9),
                name: file.name,
                type,
                size: file.size,
                uploadDate: new Date().toISOString(),
                status: 'error',
            };
            set((state) => ({
                company: state.company ? {
                    ...state.company,
                    uploadedFiles: [...state.company.uploadedFiles, companyFile]
                } : null,
            }));
        }
    },

    syncToBackend: async () => {
        const { company } = get();
        if (!company) return;

        set({ isSyncing: true });
        try {
            const summary = [company.name, company.industry, company.description]
                .filter(Boolean)
                .join(' — ');

            await brainApi.updateState({
                company_summary: summary || 'No company info provided',
                goals: [],
            });

            // Also save profile info
            await brainApi.updateProfile({
                companyName: company.name || '',
            });

            set({ isSyncing: false });
        } catch {
            set({ isSyncing: false });
        }
    },

    loadStateFromBackend: async () => {
        try {
            const state = await brainApi.getState();
            if (state.company_summary) {
                const parts = state.company_summary.split(' — ');
                set((s) => ({
                    company: s.company ? {
                        ...s.company,
                        name: parts[0] || s.company.name,
                        industry: parts[1] || s.company.industry,
                        description: parts.slice(2).join(' — ') || s.company.description,
                    } : null,
                }));
            }
        } catch {
            // silent
        }
    },
}));
