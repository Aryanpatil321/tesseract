'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    History,
    Bell,
    ChevronRight,
    Settings,
    Bot,
    Cpu,
    Zap,
    Rocket,
    Menu,
    X
} from 'lucide-react';
import { useAuthStore } from '@/lib/stores/authStore';
import { cn } from '@/lib/utils/cn';

export function Sidebar() {
    const [isOpen, setIsOpen] = React.useState(false);
    const pathname = usePathname();

    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { name: 'AI Assistant', icon: Cpu, path: '/chat' },
        { name: 'Onboarding', icon: History, path: '/onboarding' },
        { name: 'Settings', icon: Settings, path: '/settings' },
    ];

    return (
        <>
            <button
                className="fixed top-4 left-4 z-50 p-2 bg-muted rounded-lg md:hidden"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <aside className={cn(
                "fixed inset-y-0 left-0 z-40 w-64 bg-background border-r border-border transition-transform md:translate-x-0",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex flex-col h-full p-6">
                    <div className="flex items-center gap-3 px-2 mb-10">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-primary/20">A</div>
                        <div>
                            <span className="text-lg font-bold tracking-tight block leading-none text-white">TESSERACT</span>
                            <span className="text-[10px] text-text-secondary uppercase tracking-widest">Intelligent Growth</span>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <nav className="space-y-1">
                            <p className="text-[10px] text-text-secondary font-bold uppercase tracking-widest px-4 mb-2">Main Menu</p>
                            {navItems.map((item) => {
                                const isActive = pathname === item.path;
                                return (
                                    <Link
                                        key={item.path}
                                        href={item.path}
                                        className={cn(
                                            "flex items-center justify-between px-4 py-3 rounded-xl transition-all group",
                                            isActive
                                                ? "bg-muted text-white shadow-lg shadow-black/20"
                                                : "text-text-secondary hover:text-white"
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <item.icon size={18} className={cn("transition-colors", isActive ? "text-primary" : "group-hover:text-primary")} />
                                            <span className="text-sm font-medium">{item.name}</span>
                                        </div>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="mt-auto pt-6">
                        <div className="glass-premium p-4 rounded-3xl border border-white/5 relative overflow-hidden group cursor-pointer bg-gradient-to-br from-primary/10 to-transparent">
                            <div className="relative z-10">
                                <div className="flex items-center gap-2 mb-2">
                                    <Zap size={14} className="text-primary fill-primary" />
                                    <span className="text-xs font-bold text-white">Upgrade to Pro</span>
                                </div>
                                <p className="text-[10px] text-text-secondary">Get advanced insights and unlimited AI generation.</p>
                            </div>
                            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Rocket size={40} className="text-white" />
                            </div>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}

export function Topbar() {
    const user = useAuthStore(state => state.user);

    return (
        <header className="h-20 bg-background/50 backdrop-blur-xl sticky top-0 z-30 px-8 flex items-center justify-between border-b border-border/50">
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Bot size={18} className="text-primary" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-white tracking-tight">AI Growth Engine</p>
                        <p className="text-[10px] text-text-secondary font-medium uppercase tracking-widest">v2.4.0 High Precision</p>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 glass px-3 py-2 rounded-2xl border border-border group hover:border-primary/30 transition-all cursor-pointer">
                    <div className="w-6 h-6 rounded-full overflow-hidden bg-muted">
                        <img src={user?.avatar} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="text-left">
                        <p className="text-[10px] text-text-secondary font-bold leading-none">@ryan997 <span className="text-[8px] bg-primary/20 text-primary px-1 rounded ml-1">PRO</span></p>
                        <p className="text-xs font-bold text-white leading-tight">{user?.name}</p>
                    </div>
                    <ChevronRight size={14} className="text-text-secondary rotate-90" />
                </div>

                <div className="flex items-center gap-2">
                    <button className="p-2.5 text-text-secondary hover:text-white hover:bg-white/5 rounded-xl transition-all relative">
                        <Bell size={20} />
                        <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-primary rounded-full border border-background"></span>
                    </button>
                </div>
            </div>
        </header>
    );
}

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-background text-text-primary">
            <Sidebar />
            <div className="md:ml-64 flex flex-col min-h-screen">
                <Topbar />
                <main className="flex-1 p-8 max-w-[1600px] mx-auto w-full">
                    {children}
                </main>
            </div>
        </div>
    );
}
