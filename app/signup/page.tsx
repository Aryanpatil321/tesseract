'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Mail, Lock, User, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/lib/stores/authStore';

export default function SignupPage() {
    const router = useRouter();
    const login = useAuthStore(state => state.login);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        login('new-user@example.com');
        router.push('/onboarding');
    };

    return (
        <div className="min-h-screen bg-mesh text-white relative overflow-hidden flex items-center justify-center p-6 selection:bg-primary/30 font-sans">
            {/* Texture Overlay */}
            <div className="absolute inset-0 z-0 opacity-[0.04] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150" />

            {/* Light Sparks */}
            <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-yellow-200/10 rounded-full blur-[120px] pointer-events-none z-0" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none z-0" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-2xl z-10"
            >
                <div className="glass-premium p-12 rounded-[3.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
                    {/* Logo */}
                    <div className="flex flex-col items-center mb-12">
                        <motion.div
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => router.push('/')}
                            className="w-16 h-16 bg-white text-black rounded-2xl flex items-center justify-center font-black text-2xl mb-6 shadow-2xl shadow-white/10 cursor-pointer transition-transform"
                        >
                            A
                        </motion.div>
                        <h1 className="text-4xl font-black tracking-tighter mb-4 text-center">Initiate Deployment</h1>
                        <p className="text-white/40 font-bold uppercase tracking-[0.3em] text-[10px]">Create your TESSERACT account</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <label className="text-[13px] font-black uppercase tracking-widest text-white/30 ml-2">Full Name</label>
                                <div className="relative group">
                                    <User className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors" size={20} />
                                    <input
                                        type="text"
                                        placeholder="Alex Rivera"
                                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-14 py-5 outline-none focus:border-primary/50 focus:bg-white/[0.05] transition-all font-bold text-white placeholder:text-white/10 ring-1 ring-transparent focus:ring-primary/20"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="text-[13px] font-black uppercase tracking-widest text-white/30 ml-2">Company Name</label>
                                <div className="relative group">
                                    <Building2 className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors" size={20} />
                                    <input
                                        type="text"
                                        placeholder="NextGen Systems"
                                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-14 py-5 outline-none focus:border-primary/50 focus:bg-white/[0.05] transition-all font-bold text-white placeholder:text-white/10 ring-1 ring-transparent focus:ring-primary/20"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[13px] font-black uppercase tracking-widest text-white/30 ml-2">Work Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors" size={20} />
                                <input
                                    type="email"
                                    placeholder="name@company.com"
                                    className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-14 py-5 outline-none focus:border-primary/50 focus:bg-white/[0.05] transition-all font-bold text-white placeholder:text-white/10 ring-1 ring-transparent focus:ring-primary/20"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[13px] font-black uppercase tracking-widest text-white/30 ml-2">Secure Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors" size={20} />
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-14 py-5 outline-none focus:border-primary/50 focus:bg-white/[0.05] transition-all font-bold text-white placeholder:text-white/10 ring-1 ring-transparent focus:ring-primary/20"
                                    required
                                />
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                className="w-full bg-white text-black font-black py-5 rounded-2xl hover:bg-primary hover:text-white transition-all shadow-2xl active:scale-[0.98] flex items-center justify-center gap-3 text-lg tracking-tight"
                            >
                                Create Account <ArrowRight size={22} className="opacity-50" />
                            </button>
                        </div>

                        <p className="text-[11px] text-center text-white/20 font-bold max-w-xs mx-auto leading-relaxed">
                            By deploying TESSERACT, you agree to our <span className="text-white/40 hover:text-white transition-colors cursor-pointer underline underline-offset-2">Operations Terms</span> and <span className="text-white/40 hover:text-white transition-colors cursor-pointer underline underline-offset-2">Data Intelligence Policy</span>.
                        </p>
                    </form>

                    <div className="mt-12 text-center text-[13px] font-bold text-white/30">
                        Already have a hub? <button onClick={() => router.push('/login')} className="text-white hover:text-primary transition-colors underline underline-offset-4 decoration-white/10 hover:decoration-primary">Return to Hangar</button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
