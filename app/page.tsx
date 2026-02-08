'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Bot, Zap, Cpu, Target, Globe } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { motion } from 'framer-motion';

export default function LandingPage() {
    const router = useRouter();

    const navLinks = [
        { name: 'Your Team', path: '#' },
        { name: 'Solutions', path: '#' },
        { name: 'Blog', path: '#' },
        { name: 'Pricing', path: '#' },
    ];

    const partners = [
        'Dreamure', 'SWITCH.WIN', 'sphere', 'PinSpace', 'Visionix'
    ];

    const features = [
        {
            title: 'AI Market Intelligence',
            description: 'Hyper-personalized competitor tracking and market trend forecasting powered by our proprietary LLMs.',
            icon: Target,
            color: 'text-blue-400'
        },
        {
            title: 'Growth Acceleration',
            description: 'Automated conversion optimization and user behavioral modeling to scale your revenue 3x faster.',
            icon: Zap,
            color: 'text-purple-400'
        },
        {
            title: 'Global Outreach',
            description: 'Intelligent multi-channel marketing campaigns that adapt in real-time to global audience shifts.',
            icon: Globe,
            color: 'text-cyan-400'
        }
    ];

    const orbitItems = [
        { icon: Bot, color: 'bg-primary', size: 'w-14 h-14', duration: '30s', radius: 240, angle: 0 },
        { icon: Zap, color: 'bg-secondary', size: 'w-12 h-12', duration: '40s', radius: 320, angle: 120 },
        { icon: Cpu, color: 'bg-accent', size: 'w-16 h-16', duration: '35s', radius: 400, angle: 240 },
        { img: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop', radius: 280, angle: 60 },
        { img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop', radius: 360, angle: 180 },
        { img: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop', radius: 440, angle: 300 },
    ];

    return (
        <div className="min-h-screen bg-mesh text-white relative overflow-hidden selection:bg-primary/30 font-sans">
            {/* Texture Overlay */}
            <div className="absolute inset-0 z-0 opacity-[0.04] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150" />

            {/* Light Spark (Top Left) */}
            <div className="absolute -top-40 -left-40 w-[800px] h-[800px] bg-yellow-200/20 rounded-full blur-[140px] pointer-events-none z-0 opacity-80" />
            <div className="absolute -top-20 -left-20 w-[400px] h-[400px] bg-white/10 rounded-full blur-[100px] pointer-events-none z-0 opacity-60" />

            {/* Navbar */}
            <nav className="fixed top-0 left-0 right-0 z-50 px-12 py-8 flex items-center justify-between">
                <div className="flex items-center gap-3 group cursor-pointer">
                    <div className="w-10 h-10 bg-white text-black rounded-xl flex items-center justify-center font-black text-xl shadow-2xl shadow-white/10 transition-transform group-hover:scale-110">A</div>
                    <span className="text-2xl font-black tracking-tighter">TESSERACT</span>
                </div>

                <div className="hidden md:flex items-center gap-12">
                    {navLinks.map(link => (
                        <a key={link.name} href={link.path} className="text-[15px] font-semibold text-white/50 hover:text-white transition-colors tracking-tight">
                            {link.name}
                        </a>
                    ))}
                </div>

                <div className="flex items-center gap-8">
                    <button
                        onClick={() => router.push('/login')}
                        className="text-[15px] font-bold text-white/50 hover:text-white transition-colors"
                    >
                        Log In
                    </button>
                    <button
                        onClick={() => router.push('/signup')}
                        className="px-8 py-3 bg-black/60 backdrop-blur-xl text-white border border-white/10 rounded-full text-[15px] font-bold hover:bg-white hover:text-black transition-all shadow-[0_0_20px_rgba(255,255,255,0.05)]"
                    >
                        Join Now
                    </button>
                </div>
            </nav>

            {/* Hero Content */}
            <main className="relative z-10">
                <section className="relative h-screen flex flex-col justify-center px-20 max-w-[1700px] mx-auto">
                    <div className="max-w-4xl">
                        <motion.h1
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="text-hero mb-10 leading-[0.88]"
                        >
                            Unlock Top <br />
                            Marketing Talent <br />
                            You Thought Was <br />
                            Out of Reach – <br />
                            <span className="text-white/40 italic font-medium -tracking-[0.06em]">Now Just One <br /> Click Away!</span>
                        </motion.h1>

                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="flex items-center gap-8 mt-4"
                        >
                            <button
                                onClick={() => router.push('/signup')}
                                className="flex items-center gap-4 bg-black text-white px-10 py-5 rounded-full font-extrabold text-lg group hover:bg-white hover:text-black transition-all border border-white/10 shadow-2xl"
                            >
                                Start Project <ArrowUpRight className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                            </button>

                            <div className="group cursor-pointer inline-flex items-center gap-4 bg-white/5 backdrop-blur-3xl p-2.5 pr-6 rounded-full border border-white/10 hover:border-white/20 transition-all shadow-xl">
                                <div className="w-10 h-10 rounded-full bg-[#9167FF] flex items-center justify-center font-black text-sm ring-4 ring-white/5 shadow-inner">D</div>
                                <span className="text-[15px] font-bold text-white/90">David</span>
                            </div>
                        </motion.div>
                    </div>

                    {/* Orbit Visual - Re-scaled and Optimized */}
                    <div className="hidden lg:block absolute top-1/2 right-10 -translate-y-1/2 w-[900px] h-[900px] pointer-events-none orbit-perspective">
                        {/* Centered Stats */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center z-20 [transform:rotateX(-55deg)]">
                            <h2 className="text-8xl font-black tracking-tighter">20k+</h2>
                            <p className="text-white/40 font-bold uppercase tracking-[0.3em] text-[11px] mt-4">Specialists</p>
                        </div>

                        {/* Orbit Lines - Thinner and larger */}
                        {[240, 320, 400, 480].map((radius, i) => (
                            <div
                                key={i}
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.03]"
                                style={{ width: radius * 2, height: radius * 2 }}
                            />
                        ))}

                        {/* Orbit Items - Spread out correctly */}
                        {orbitItems.map((item, i) => (
                            <div
                                key={i}
                                className="absolute top-1/2 left-1/2 animate-orbit"
                                style={{
                                    '--orbit-radius': `${item.radius}px`,
                                    '--orbit-duration': item.duration || '30s',
                                    animationDelay: `-${(i * 5)}s`
                                } as React.CSSProperties}
                            >
                                <div className={cn(
                                    "rounded-2xl flex items-center justify-center p-2.5 shadow-[0_0_30px_rgba(0,0,0,0.5)] border border-white/10 overflow-hidden backdrop-blur-3xl transition-transform hover:scale-110",
                                    item.color || "bg-card/90",
                                    item.size || "w-12 h-12",
                                    "ring-1 ring-white/5"
                                )}>
                                    {item.icon ? (
                                        <item.icon className="text-white shrink-0" size={28} />
                                    ) : (
                                        <img src={item.img} alt="" className="w-full h-full object-cover" />
                                    )}
                                    {/* Glow Halo */}
                                    <div className="absolute inset-0 bg-white/5 opacity-50" />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* About Section */}
                <section className="py-40 px-20 max-w-[1700px] mx-auto border-t border-white/5 bg-black/20">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-32 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -100 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            viewport={{ once: true }}
                        >
                            <p className="text-secondary font-black uppercase tracking-[0.4em] text-xs mb-6">Our Mission</p>
                            <h2 className="text-6xl font-black mb-10 leading-[1.1] tracking-tighter">
                                Redefining the <br />
                                <span className="text-white/50">Future of Work</span>
                            </h2>
                            <p className="text-xl text-white/40 leading-relaxed font-medium mb-10 max-w-xl">
                                We believe that elite talent shouldn&apos;t be gated by geographical boundaries or traditional agency models.TESSERACT bridges the gap between visionary companies and the world&apos;s most intelligent minds.
                            </p>
                            <div className="grid grid-cols-2 gap-12">
                                <div>
                                    <p className="text-4xl font-black text-white mb-2">99%</p>
                                    <p className="text-sm text-white/30 font-bold uppercase tracking-wider">Success Rate</p>
                                </div>
                                <div>
                                    <p className="text-4xl font-black text-white mb-2">24h</p>
                                    <p className="text-sm text-white/30 font-bold uppercase tracking-wider">Turnaround</p>
                                </div>
                            </div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1 }}
                            viewport={{ once: true }}
                            className="relative group"
                        >
                            <div className="aspect-square rounded-[4rem] overflow-hidden border border-white/10 rotate-3 group-hover:rotate-0 transition-transform duration-700">
                                <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=1200&fit=crop" alt="Team working" className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-700" />
                            </div>
                            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -z-10 group-hover:bg-primary/30 transition-colors" />
                        </motion.div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-40 px-20 max-w-[1700px] mx-auto">
                    <div className="text-center mb-32">
                        <p className="text-primary font-black uppercase tracking-[0.4em] text-xs mb-6">Capabilities</p>
                        <h2 className="text-7xl font-black tracking-tighter">Built for Performance</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {features.map((feature, i) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: i * 0.1 }}
                                viewport={{ once: true }}
                                className="group p-12 rounded-[3.5rem] bg-white/5 border border-white/10 hover:border-white/20 transition-all hover:-translate-y-4 shadow-2xl relative overflow-hidden"
                            >
                                <div className={cn("w-20 h-20 rounded-3xl flex items-center justify-center mb-10 transition-transform group-hover:scale-110 group-hover:rotate-3", feature.color, "bg-white/5 backdrop-blur-xl border border-white/10 shadow-inner")}>
                                    <feature.icon size={32} />
                                </div>
                                <h3 className="text-3xl font-black mb-6 tracking-tight">{feature.title}</h3>
                                <p className="text-lg text-white/40 leading-relaxed font-medium">{feature.description}</p>

                                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-[40px] group-hover:bg-white/10 transition-colors" />
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* Partners Footer - High Fidelity */}
                <footer className="px-24 py-20 border-t border-white/5 bg-black/40">
                    <div className="max-w-[1700px] mx-auto">
                        <div className="flex items-center justify-between text-white/30 font-bold text-xl tracking-tighter grayscale mb-20">
                            {partners.map((name) => (
                                <div key={name} className="flex items-center gap-10 group cursor-pointer hover:text-white/60 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-1.5 h-1.5 bg-white/20 rounded-full group-hover:bg-white group-hover:scale-150 transition-all" />
                                        <span>{name}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-20 pt-20 border-t border-white/5">
                            <div className="col-span-1 md:col-span-1">
                                <div className="flex items-center gap-3 mb-10">
                                    <div className="w-8 h-8 bg-white text-black rounded-lg flex items-center justify-center font-black text-lg">A</div>
                                    <span className="text-xl font-black tracking-tighter text-white">TESSERACT</span>
                                </div>
                                <p className="text-white/40 font-medium leading-relaxed">
                                    Empowering the next generation of visionary startups with elite marketing intelligence.
                                </p>
                            </div>
                            <div>
                                <h4 className="text-white font-bold mb-10 uppercase tracking-widest text-xs">Product</h4>
                                <ul className="space-y-6 text-white/40 font-medium">
                                    <li className="hover:text-white transition-colors cursor-pointer">AI Assistant</li>
                                    <li className="hover:text-white transition-colors cursor-pointer">Market Intel</li>
                                    <li className="hover:text-white transition-colors cursor-pointer">Idea Lab</li>
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-white font-bold mb-10 uppercase tracking-widest text-xs">Company</h4>
                                <ul className="space-y-6 text-white/40 font-medium">
                                    <li className="hover:text-white transition-colors cursor-pointer">About Us</li>
                                    <li className="hover:text-white transition-colors cursor-pointer">Careers</li>
                                    <li className="hover:text-white transition-colors cursor-pointer">Contact</li>
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-white font-bold mb-10 uppercase tracking-widest text-xs">Legal</h4>
                                <ul className="space-y-6 text-white/40 font-medium">
                                    <li className="hover:text-white transition-colors cursor-pointer">Privacy</li>
                                    <li className="hover:text-white transition-colors cursor-pointer">Terms</li>
                                </ul>
                            </div>
                        </div>

                        <div className="mt-40 text-center text-white/20 text-sm font-bold uppercase tracking-[0.5em]">
                            © 2026 TESSERACT — All Rights Reserved
                        </div>
                    </div>
                </footer>
            </main>
        </div>
    );
}
