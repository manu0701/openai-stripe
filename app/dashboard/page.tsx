'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import LoadingSpinner from '@/app/components/LoadingSpinner';
import PricingModal from '@/app/components/PricingModal';

import FadeIn from '@/app/components/FadeIn';

import { User } from '@supabase/supabase-js';

interface CategoryScore {
    score: number;
}

interface AnalysisResult {
    score: number;
    summary: string;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
}

interface Report {
    id: string;
    user_id: string;
    url: string;
    created_at: string;
    content: AnalysisResult; // Further refine this if content structure is known
    score?: number;
    overallScore?: number;
    overall_score?: number;
    categories?: string | { [key: string]: CategoryScore };
}

export default function Dashboard() {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
    const [credits, setCredits] = useState<number | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [reports, setReports] = useState<Report[]>([]);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }
            setUser(user);

            // Fetch profile for credits
            const { data: profile } = await supabase
                .from('profiles')
                .select('credits')
                .eq('id', user.id)
                .single();

            setCredits(profile?.credits || 0);

            // Fetch recent reports
            const { data: recentReports } = await supabase
                .from('reports')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(5);

            setReports(recentReports || []);
        };

        getUser();
    }, [router, supabase]);

    const handleAnalyze = async () => {
        if (!url) return;
        setLoading(true);

        try {
            const { data: { session } } = await supabase.auth.getSession();

            const res = await fetch(
                `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/analyze`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${session?.access_token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ url }),
                }
            );

            const data = await res.json();

            if (data.error) {
                setMessage(data.error);
            } else if (data.report) {
                // Redirect to report page
                router.push(`/report/${data.report.id}`);
            }
        } catch (error) {
            console.error('Error:', error);
            setMessage('An error occurred during analysis.');
        } finally {
            setLoading(false);
        }
    };



    if (!user) return <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 text-slate-900 flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 text-slate-900 p-8 font-sans selection:bg-blue-100 selection:text-blue-900">
            {loading && <LoadingSpinner />}

            {/* Header */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-neutral-bg/80 backdrop-blur-md border-b border-neutral-light">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold shadow-lg">
                            ✓
                        </div>
                        <span className="font-bold text-xl tracking-tight font-heading text-neutral-black">
                            LaunchCheck
                        </span>
                    </Link>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 px-4 py-2 bg-neutral-bg-secondary rounded-full border border-neutral-light">
                            <span className="text-sm font-medium text-neutral-medium">Credits:</span>
                            <span className="text-sm font-bold text-neutral-black">{credits}</span>
                            <button
                                onClick={() => setIsPricingModalOpen(true)}
                                className="ml-2 text-xs font-bold text-primary hover:text-primary-dark uppercase"
                            >
                                Buy More
                            </button>
                        </div>

                        <div className="relative">
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="w-10 h-10 rounded-full bg-neutral-light flex items-center justify-center text-neutral-medium font-bold border border-white shadow-sm hover:border-primary transition-colors focus:outline-none"
                            >
                                {user?.email?.[0].toUpperCase()}
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-neutral-light py-1 z-50">
                                    <button
                                        onClick={async () => {
                                            await supabase.auth.signOut();
                                            window.location.href = '/?message=logged_out';
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-functional-error hover:bg-functional-error/10 transition-colors flex items-center gap-2"
                                    >
                                        Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-6 py-12 pt-32">
                <main className="grid lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 space-y-12">
                        {/* URL Input Section */}
                        <FadeIn className="bg-white p-8 rounded-2xl shadow-card border border-neutral-light">
                            <h2 className="text-2xl font-bold text-neutral-black mb-2 font-heading">Analyze New URL</h2>
                            <p className="text-neutral-medium mb-8">Enter a landing page URL to get a comprehensive launch audit.</p>

                            <div className="flex gap-4">
                                <input
                                    type="url"
                                    placeholder="https://your-startup.com"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    className="flex-1 px-6 py-4 bg-neutral-bg-secondary border border-neutral-light rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-neutral-black placeholder:text-neutral-medium"
                                />
                                <button
                                    onClick={handleAnalyze}
                                    disabled={loading}
                                    className="px-8 py-4 bg-primary hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-all shadow-button hover:shadow-card-hover flex items-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <span className="animate-spin">↻</span> Analyzing...
                                        </>
                                    ) : (
                                        <>Analyze Site →</>
                                    )}
                                </button>
                            </div>

                            {message && (
                                <div className={`mt-6 p-4 rounded-xl text-sm font-medium flex items-center gap-3 ${message.includes('Error') || message.includes('Please')
                                    ? 'bg-functional-error/10 text-functional-error'
                                    : 'bg-functional-success/10 text-functional-success'
                                    }`}>
                                    <span className="text-lg">
                                        {message.includes('Error') || message.includes('Please') ? '⚠️' : '✓'}
                                    </span>
                                    {message}
                                </div>
                            )}
                        </FadeIn>

                        {/* Recent Reports */}
                        <FadeIn delay={0.2}>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-neutral-black font-heading">Recent Reports</h2>
                                <button className="text-sm font-medium text-neutral-medium hover:text-primary transition-colors">View All</button>
                            </div>

                            {reports.length === 0 ? (
                                <div className="text-center py-20 bg-white rounded-2xl border border-neutral-light border-dashed">
                                    <div className="text-4xl mb-4 opacity-20">📊</div>
                                    <p className="text-neutral-medium">No reports yet. Analyze your first URL above!</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {reports.map((report) => {
                                        let displayScore = 'N/A';
                                        try {
                                            // Always calculate average from categories if available
                                            if (report.content && report.content.categories) {
                                                const categories = typeof report.content.categories === 'string'
                                                    ? JSON.parse(report.content.categories)
                                                    : report.content.categories;

                                                if (categories && typeof categories === 'object') {
                                                    const scores = Object.values(categories).map((c: CategoryScore) => c.score || 0);
                                                    if (scores.length > 0) {
                                                        const avg = Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length);
                                                        displayScore = String(avg);
                                                    }
                                                }
                                            }
                                        } catch (e) {
                                            console.error('Error extracting score:', e);
                                        }

                                        return (
                                            <div
                                                key={report.id}
                                                onClick={() => router.push(`/report/${report.id}`)}
                                                className="group bg-white p-6 rounded-xl border border-neutral-light hover:border-primary/30 hover:shadow-card-hover transition-all cursor-pointer flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${Number(displayScore) >= 90 ? 'bg-functional-success/10 text-functional-success' :
                                                        Number(displayScore) >= 70 ? 'bg-functional-warning/10 text-functional-warning' :
                                                            'bg-functional-error/10 text-functional-error'
                                                        }`}>
                                                        {displayScore}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-neutral-black group-hover:text-primary transition-colors">{report.url}</h3>
                                                        <p className="text-sm text-neutral-medium">{new Date(report.created_at).toLocaleDateString()} • {new Date(report.created_at).toLocaleTimeString()}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-6">

                                                    <div className="w-8 h-8 rounded-full bg-white border border-neutral-light flex items-center justify-center text-neutral-medium group-hover:text-primary group-hover:border-primary transition-all">
                                                        →
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </FadeIn>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-8">
                        <FadeIn delay={0.4} className="bg-primary text-white p-8 rounded-2xl shadow-card relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
                            <div className="relative z-10">
                                <h3 className="text-xl font-bold mb-2 font-heading">Pro Tips</h3>
                                <p className="text-primary-light text-sm leading-relaxed mb-6">
                                    Did you know? Improving your semantic HTML can boost your SEO score by up to 15%.
                                </p>
                                <button className="text-sm font-bold text-white hover:text-primary-light transition-colors">
                                    Read Documentation →
                                </button>
                            </div>
                        </FadeIn>

                        <FadeIn delay={0.5} className="bg-white p-6 rounded-2xl shadow-card border border-neutral-light">
                            <h3 className="font-bold text-neutral-black mb-4 font-heading">Need Help?</h3>
                            <p className="text-neutral-medium text-sm mb-4">
                                Having trouble with your analysis? Contact our support team.
                            </p>
                            <button className="w-full py-3 bg-neutral-bg-secondary hover:bg-neutral-light text-neutral-dark rounded-xl text-sm font-bold transition-all">
                                Contact Support
                            </button>
                        </FadeIn>
                    </div>
                </main>
            </div>

            {/* Pricing Modal */}
            <PricingModal
                isOpen={isPricingModalOpen}
                onClose={() => setIsPricingModalOpen(false)}
                userEmail={user?.email || ''}
            />
        </div >
    );
}
