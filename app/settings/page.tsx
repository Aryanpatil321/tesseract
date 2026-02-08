'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { User, Bell, Shield, Loader2, CheckCircle } from 'lucide-react';
import { brainApi, UserSettings } from '@/lib/api/brain';

export default function SettingsPage() {
    const [settings, setSettings] = React.useState<UserSettings>({
        notifications_email: true,
        notifications_alerts: true,
        theme: 'dark',
    });
    const [profileName, setProfileName] = React.useState('');
    const [profileEmail, setProfileEmail] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(true);
    const [isSaving, setIsSaving] = React.useState(false);
    const [saved, setSaved] = React.useState(false);

    // Load settings + profile from backend on mount
    React.useEffect(() => {
        (async () => {
            try {
                const [settingsRes, profileRes] = await Promise.all([
                    brainApi.getSettings(),
                    brainApi.getProfile(),
                ]);
                setSettings(settingsRes);
                setProfileName(profileRes.name);
                setProfileEmail(profileRes.email);
            } catch {
                // Backend offline — use defaults
            }
            setIsLoading(false);
        })();
    }, []);

    const handleSave = async () => {
        setIsSaving(true);
        setSaved(false);
        try {
            await Promise.all([
                brainApi.updateSettings(settings),
                brainApi.updateProfile({ name: profileName, email: profileEmail }),
            ]);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch {
            // silent
        }
        setIsSaving(false);
    };

    if (isLoading) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-primary" size={32} />
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Settings</h1>
                    <p className="text-text-secondary">Manage your account settings and preferences</p>
                </div>

                <div className="grid gap-6">
                    <div className="glass-dark rounded-2xl p-6 border border-border">
                        <div className="flex items-center gap-3 mb-4">
                            <User className="text-primary" size={20} />
                            <h2 className="text-xl font-bold">Profile Settings</h2>
                        </div>
                        <div className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-text-secondary">Name</label>
                                    <input
                                        className="w-full bg-muted border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
                                        placeholder="Alex Johnson"
                                        value={profileName}
                                        onChange={(e) => setProfileName(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-text-secondary">Email</label>
                                    <input
                                        type="email"
                                        className="w-full bg-muted border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
                                        placeholder="alex@company.com"
                                        value={profileEmail}
                                        onChange={(e) => setProfileEmail(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-dark rounded-2xl p-6 border border-border">
                        <div className="flex items-center gap-3 mb-4">
                            <Bell className="text-primary" size={20} />
                            <h2 className="text-xl font-bold">Notifications</h2>
                        </div>
                        <div className="space-y-3">
                            <label className="flex items-center justify-between p-3 bg-muted/50 rounded-xl cursor-pointer">
                                <span className="text-sm">Email notifications</span>
                                <input
                                    type="checkbox"
                                    className="w-5 h-5"
                                    checked={settings.notifications_email}
                                    onChange={(e) => setSettings({ ...settings, notifications_email: e.target.checked })}
                                />
                            </label>
                            <label className="flex items-center justify-between p-3 bg-muted/50 rounded-xl cursor-pointer">
                                <span className="text-sm">Alert notifications</span>
                                <input
                                    type="checkbox"
                                    className="w-5 h-5"
                                    checked={settings.notifications_alerts}
                                    onChange={(e) => setSettings({ ...settings, notifications_alerts: e.target.checked })}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="glass-dark rounded-2xl p-6 border border-border">
                        <div className="flex items-center gap-3 mb-4">
                            <Shield className="text-primary" size={20} />
                            <h2 className="text-xl font-bold">Privacy & Security</h2>
                        </div>
                        <button className="px-6 py-3 bg-muted border border-border text-white rounded-xl font-bold hover:bg-muted/80 transition-all">
                            Change Password
                        </button>
                    </div>

                    {/* Save button */}
                    <div className="flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex items-center gap-2 px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all disabled:opacity-50"
                        >
                            {isSaving ? (
                                <><Loader2 size={18} className="animate-spin" /> Saving...</>
                            ) : saved ? (
                                <><CheckCircle size={18} /> Saved!</>
                            ) : (
                                'Save Settings'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
