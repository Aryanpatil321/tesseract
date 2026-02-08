'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Mail, Lock, Github, Chrome } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/lib/stores/authStore';

export default function LoginPage() {
    const [email, setEmail] = React.useState('');
    const login = useAuthStore(state => state.login);
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        login(email || 'demo@example.com');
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
                className="w-full max-w-lg z-10"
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
                        <h1 className="text-4xl font-black tracking-tighter mb-4">Welcome Back</h1>
                        <p className="text-white/40 font-bold uppercase tracking-[0.3em] text-[10px]">Enter your intelligence hub</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-3">
                            <label className="text-[13px] font-black uppercase tracking-widest text-white/30 ml-2">Work Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors" size={20} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@company.com"
                                    className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-14 py-5 outline-none focus:border-primary/50 focus:bg-white/[0.05] transition-all font-bold text-white placeholder:text-white/10 ring-1 ring-transparent focus:ring-primary/20"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center px-2">
                                <label className="text-[13px] font-black uppercase tracking-widest text-white/30">Password</label>
                                <button type="button" className="text-[11px] font-black uppercase tracking-widest text-primary hover:text-white transition-colors">Forgot?</button>
                            </div>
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

                        <button
                            type="submit"
                            className="w-full bg-white text-black font-black py-5 rounded-2xl hover:bg-primary hover:text-white transition-all shadow-2xl active:scale-[0.98] flex items-center justify-center gap-3 mt-4 text-lg tracking-tight"
                        >
                            Authorize <ArrowRight size={22} className="opacity-50" />
                        </button>
                    </form>

                    {/* Social Auth */}
                    <div className="mt-12 flex items-center gap-6">
                        <div className="h-px bg-white/5 flex-1" />
                        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white/20">or continue with</span>
                        <div className="h-px bg-white/5 flex-1" />
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-8">
                        <button className="flex items-center justify-center gap-3 py-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all font-bold text-sm">
                            <Github size={20} /> Github
                        </button>
                        <button className="flex items-center justify-center gap-3 py-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all font-bold text-sm">
                            <Chrome size={20} /> Google
                        </button>
                    </div>

                    <div className="mt-12 text-center text-[13px] font-bold text-white/30">
                        Don&apos;t have an intelligence core? <button onClick={() => router.push('/signup')} className="text-white hover:text-primary transition-colors underline underline-offset-4 decoration-white/10 hover:decoration-primary">Deploy Now</button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
