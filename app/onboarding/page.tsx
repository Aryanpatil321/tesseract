'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Building2,
    FileUp,
    Table,
    CheckCircle2,
    ChevronRight,
    ChevronLeft,
    Upload,
    FileText,
    X,
    Loader2
} from 'lucide-react';

import { useCompanyStore } from '@/lib/stores/companyStore';
import { useChatStore } from '@/lib/stores/chatStore';
import { toast } from 'sonner';

const steps = [
    { id: 1, title: 'Company', icon: Building2 },
    { id: 2, title: 'Documents', icon: FileUp },
    { id: 3, title: 'Data', icon: Table },
    { id: 4, title: 'Confirm', icon: CheckCircle2 },
];

export default function OnboardingPage() {
    const [step, setStep] = React.useState(1);
    const router = useRouter();
    const { company, updateCompany, uploadFile, isUploading, syncToBackend } = useCompanyStore();
    const setActiveMode = useChatStore(state => state.setActiveMode);

    const pdfInputRef = React.useRef<HTMLInputElement>(null);
    const csvInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>, type: 'pdf' | 'csv') => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                await uploadFile(file, type);
                toast.success(`${file.name} uploaded successfully`);
            } catch {
                toast.error(`Failed to upload ${file.name}`);
            }
        }
        // Reset input so the same file can be re-selected
        e.target.value = '';
    };

    const handleNext = () => {
        if (step < 4) {
            setStep(step + 1);
        } else {
            // Navigate immediately, sync in background (non-blocking)
            router.push('/dashboard');
            syncToBackend().catch(() => { });
        }
    };

    const handleBack = () => {
        if (step > 1) setStep(step - 1);
    };

    return (
        <div className="min-h-screen bg-background flex flex-col p-6 md:p-12">
            <div className="max-w-4xl mx-auto w-full">
                {/* Progress Bar */}
                <div className="flex justify-between items-center mb-12 relative">
                    <div className="absolute h-0.5 bg-muted left-0 right-0 top-1/2 -translate-y-1/2 -z-10" />
                    {steps.map((s) => (
                        <div key={s.id} className="flex flex-col items-center gap-2">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${step >= s.id ? 'bg-primary border-primary text-white scale-110' : 'bg-muted border-border text-text-secondary'
                                }`}>
                                <s.icon size={20} />
                            </div>
                            <span className={`text-xs font-medium ${step >= s.id ? 'text-white' : 'text-text-secondary'}`}>
                                {s.title}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Content */}
                <div className="glass-dark rounded-3xl p-8 border border-border min-h-[500px] flex flex-col">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex-1"
                        >
                            {step === 1 && (
                                <div className="space-y-6">
                                    <div>
                                        <h2 className="text-2xl font-bold mb-2">Company Information</h2>
                                        <p className="text-text-secondary">Let&apos;s start with some basic details about your business.</p>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-text-secondary">Company Name</label>
                                            <input
                                                className="w-full bg-muted border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
                                                value={company?.name}
                                                onChange={(e) => updateCompany({ name: e.target.value })}
                                                placeholder="Acme Corp"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-text-secondary">Industry</label>
                                            <input
                                                className="w-full bg-muted border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
                                                value={company?.industry}
                                                onChange={(e) => updateCompany({ industry: e.target.value })}
                                                placeholder="Technology"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-text-secondary">Brief Description</label>
                                        <textarea
                                            className="w-full bg-muted border border-border rounded-xl px-4 py-3 outline-none focus:border-primary min-h-[120px]"
                                            value={company?.description}
                                            onChange={(e) => updateCompany({ description: e.target.value })}
                                            placeholder="What does your company do?"
                                        />
                                    </div>

                                    <div className="pt-4">
                                        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 flex items-center justify-between gap-4">
                                            <div>
                                                <p className="text-sm font-bold text-white">Don&apos;t have a company yet?</p>
                                                <p className="text-xs text-text-secondary">Start with our &quot;Idea Lab&quot; to brainstorm your next big thing.</p>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    setActiveMode('idea-lab');
                                                    router.push('/chat');
                                                }}
                                                className="px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
                                            >
                                                Go to Idea Lab
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-6">
                                    <div>
                                        <h2 className="text-2xl font-bold mb-2">Upload PDF Documents</h2>
                                        <p className="text-text-secondary">Upload reports, strategy docs, or financial statements for AI analysis.</p>
                                    </div>
                                    <input
                                        type="file"
                                        ref={pdfInputRef}
                                        className="hidden"
                                        accept=".pdf"
                                        onChange={(e) => handleFileSelect(e, 'pdf')}
                                    />
                                    <div
                                        onClick={() => pdfInputRef.current?.click()}
                                        className={`border-2 border-dashed border-border rounded-3xl p-12 flex flex-col items-center justify-center gap-4 hover:border-primary/50 transition-colors cursor-pointer group ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
                                    >
                                        <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            {isUploading ? <Loader2 className="text-primary animate-spin" size={32} /> : <Upload className="text-primary" size={32} />}
                                        </div>
                                        <div className="text-center">
                                            <p className="font-semibold">{isUploading ? 'Uploading...' : 'Click to upload or drag & drop'}</p>
                                            <p className="text-sm text-text-secondary">PDF files up to 20MB</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        {company?.uploadedFiles.filter((f: any) => f.type === 'pdf').map((file: any) => (
                                            <div key={file.id} className="flex items-center justify-between p-3 bg-muted rounded-xl border border-border">
                                                <div className="flex items-center gap-3">
                                                    <FileText className="text-primary" size={20} />
                                                    <div>
                                                        <p className="text-sm font-medium">{file.name}</p>
                                                        <p className="text-xs text-text-secondary">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => useCompanyStore.getState().removeFile(file.id)}
                                                    className="text-text-secondary hover:text-red-400"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-6">
                                    <div>
                                        <h2 className="text-2xl font-bold mb-2">Upload CSV Metrics</h2>
                                        <p className="text-text-secondary">Provide your quantitative data like revenue, churn, and sales figures.</p>
                                    </div>
                                    <input
                                        type="file"
                                        ref={csvInputRef}
                                        className="hidden"
                                        accept=".csv"
                                        onChange={(e) => handleFileSelect(e, 'csv')}
                                    />
                                    <div
                                        onClick={() => csvInputRef.current?.click()}
                                        className={`border-2 border-dashed border-border rounded-3xl p-12 flex flex-col items-center justify-center gap-4 hover:border-primary/50 transition-colors cursor-pointer group ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
                                    >
                                        <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            {isUploading ? <Loader2 className="text-accent animate-spin" size={32} /> : <Table className="text-accent" size={32} />}
                                        </div>
                                        <div className="text-center">
                                            <p className="font-semibold">{isUploading ? 'Uploading...' : 'Click to upload CSV data'}</p>
                                            <p className="text-sm text-text-secondary">metrics_q4_2024.csv</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        {company?.uploadedFiles.filter((f: any) => f.type === 'csv').map((file: any) => (
                                            <div key={file.id} className="flex items-center justify-between p-3 bg-muted rounded-xl border border-border">
                                                <div className="flex items-center gap-3">
                                                    <Table className="text-accent" size={20} />
                                                    <div>
                                                        <p className="text-sm font-medium">{file.name}</p>
                                                        <p className="text-xs text-text-secondary">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => useCompanyStore.getState().removeFile(file.id)}
                                                    className="text-text-secondary hover:text-red-400"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {step === 4 && (
                                <div className="space-y-6 text-center py-12">
                                    <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <CheckCircle2 size={48} />
                                    </div>
                                    <h2 className="text-3xl font-bold">Ready to Analyze!</h2>
                                    <p className="text-text-secondary max-w-md mx-auto">
                                        We&apos;ve gathered your company info and data. Our AI is ready to generate your dashboard and deep analysis.
                                    </p>
                                    <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto mt-8">
                                        <div className="p-4 bg-muted rounded-2xl border border-border">
                                            <p className="text-2xl font-bold">{company?.uploadedFiles.filter((f: any) => f.type === 'pdf').length || 0}</p>
                                            <p className="text-xs text-text-secondary">Documents</p>
                                        </div>
                                        <div className="p-4 bg-muted rounded-2xl border border-border">
                                            <p className="text-2xl font-bold">{company?.uploadedFiles.filter((f: any) => f.type === 'csv').length || 0}</p>
                                            <p className="text-xs text-text-secondary">CSV Files</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex justify-between mt-8 pt-8 border-t border-border">
                        <button
                            onClick={handleBack}
                            disabled={step === 1}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border hover:bg-muted transition-colors disabled:opacity-50"
                        >
                            <ChevronLeft size={20} /> Back
                        </button>
                        <button
                            onClick={handleNext}
                            disabled={isUploading}
                            className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                        >
                            {step === 4 ? 'Go to Dashboard' : 'Next Step'} <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
