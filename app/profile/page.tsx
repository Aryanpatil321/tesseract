'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { useAuthStore } from '@/lib/stores/authStore';
import { brainApi, UserProfile } from '@/lib/api/brain';
import { Loader2, CheckCircle } from 'lucide-react';

export default function ProfilePage() {
    const user = useAuthStore(state => state.user);
    const [profile, setProfile] = React.useState<UserProfile>({
        name: user?.name || '',
        email: user?.email || '',
        avatar: user?.avatar || '',
        companyName: '',
    });
    const [isLoading, setIsLoading] = React.useState(true);
    const [isSaving, setIsSaving] = React.useState(false);
    const [saved, setSaved] = React.useState(false);

    // Load profile from backend
    React.useEffect(() => {
        (async () => {
            try {
                const backendProfile = await brainApi.getProfile();
                setProfile(prev => ({
                    ...prev,
                    ...backendProfile,
                    // Prefer local auth user data if backend is empty
                    name: backendProfile.name || user?.name || '',
                    email: backendProfile.email || user?.email || '',
                    avatar: backendProfile.avatar || user?.avatar || '',
                }));
            } catch {
                // Backend offline — use auth store data
            }
            setIsLoading(false);
        })();
    }, [user]);

    const handleSave = async () => {
        setIsSaving(true);
        setSaved(false);
        try {
            await brainApi.updateProfile(profile);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch {
            // silent
        }
        setIsSaving(false);
    };

    const avatarUrl = profile.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name || 'user'}`;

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
                    <h1 className="text-3xl font-bold mb-2">Profile</h1>
                    <p className="text-text-secondary">View and edit your profile information</p>
                </div>

                <div className="glass-dark rounded-2xl p-8 border border-border">
                    <div className="flex items-center gap-6 mb-8">
                        <div className="w-24 h-24 rounded-full overflow-hidden bg-muted">
                            <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">{profile.name || 'Your Name'}</h2>
                            <p className="text-text-secondary">{profile.email || 'your@email.com'}</p>
                            {profile.companyName && (
                                <p className="text-text-secondary text-sm mt-1">{profile.companyName}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-text-secondary">Full Name</label>
                            <input
                                className="w-full bg-muted border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
                                value={profile.name}
                                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-text-secondary">Email Address</label>
                            <input
                                className="w-full bg-muted border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
                                value={profile.email}
                                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-text-secondary">Company Name</label>
                            <input
                                className="w-full bg-muted border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
                                value={profile.companyName}
                                onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                                placeholder="Your company"
                            />
                        </div>
                    </div>

                    <div className="mt-6">
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all disabled:opacity-50"
                        >
                            {isSaving ? (
                                <><Loader2 size={18} className="animate-spin" /> Saving...</>
                            ) : saved ? (
                                <><CheckCircle size={18} /> Saved!</>
                            ) : (
                                'Update Profile'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
