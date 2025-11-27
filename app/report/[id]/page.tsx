'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import CircularScore from '@/app/components/CircularScore';

import FadeIn from '@/app/components/FadeIn';

interface ReportContent {
    score?: number;
    summary?: string;
    strengths?: string[];
    weaknesses?: string[];
    categories?: {
        [key: string]: {
            score: number;
            findings?: string[];
        }
    };
}

interface Report {
    id: string;
    user_id: string;
    url: string;
    content: ReportContent;
    created_at: string;
}

export default function ReportPage() {
    // ... existing state ...
    const { id } = useParams();
    const [report, setReport] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const supabase = createClient();

    // ... existing useEffect ...
    useEffect(() => {
        async function fetchReport() {
            try {
                const { data, error } = await supabase
                    .from('reports')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error || !data) {
                    console.error('Error fetching report:', error);
                    router.push('/dashboard');
                    return;
                }

                setReport(data);
            } catch (error) {
                console.error('Error:', error);
                router.push('/dashboard');
            } finally {
                setLoading(false);
            }
        }

        if (id) {
            fetchReport();
        }
    }, [id, router, supabase]);

    if (loading) return <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center">Loading Report...</div>;

    const { content } = report;

    // Calculate overall score if not present (backward compatibility or new structure)
    const categories = content.categories || {};
    const overallScore = content.score || Math.round(
        (Object.values(categories).reduce((acc: number, cat: { score: number }) => acc + (cat.score || 0), 0) as number) /
        (Object.keys(categories).length || 1)
    );

    const categoryColors = {
        accessibility: 'purple',
        seo: 'blue',
        content: 'orange',
        security: 'red'
    };

    const categoryLabels = {
        accessibility: 'Accessibility',
        seo: 'SEO',
        content: 'Content',
        security: 'Security'
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 p-8 font-sans selection:bg-emerald-100 selection:text-emerald-900">
            {/* Background Decor */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-emerald-200/20 blur-[120px] rounded-full" />
                <div className="absolute bottom-[0%] right-[0%] w-[40%] h-[40%] bg-blue-200/20 blur-[120px] rounded-full" />
            </div>

            <div className="max-w-5xl mx-auto relative z-10">
                <header className="mb-12 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">
                            Analysis Report
                        </h1>
                        <p className="text-slate-500 mt-2">{report.url}</p>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="text-slate-500 hover:text-slate-900 transition-colors font-medium"
                    >
                        ← Back to Dashboard
                    </button>
                </header>

                <main className="space-y-8">
                    {/* Score Card */}
                    <FadeIn className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 flex flex-col items-center justify-center">
                        <div className="text-center mb-6">
                            <h2 className="text-2xl font-semibold mb-2 text-slate-900">Overall Score</h2>
                            <p className="text-slate-500">Average across all categories</p>
                        </div>
                        <CircularScore score={overallScore} size={220} strokeWidth={18} />
                    </FadeIn>

                    {/* Summary */}
                    <FadeIn delay={0.1} className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
                        <h2 className="text-xl font-semibold mb-4 text-slate-900">Executive Summary</h2>
                        <p className="text-slate-700 leading-relaxed">{content.summary}</p>
                    </FadeIn>

                    {/* Categories Grid */}
                    {content.categories ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {(Object.entries(content.categories) as [string, { score: number; findings?: string[]; }][]).map(([key, data], index) => {
                                const color = categoryColors[key as keyof typeof categoryColors];
                                const label = categoryLabels[key as keyof typeof categoryLabels];

                                // Map color names to Tailwind classes
                                const colorClasses = {
                                    purple: { text: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100', ring: 'ring-purple-500' },
                                    blue: { text: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100', ring: 'ring-blue-500' },
                                    orange: { text: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-100', ring: 'ring-orange-500' },
                                    red: { text: 'text-red-600', bg: 'bg-red-50', border: 'border-red-100', ring: 'ring-red-500' },
                                };
                                const theme = colorClasses[color as keyof typeof colorClasses];

                                return (
                                    <FadeIn
                                        key={key}
                                        delay={0.2 + index * 0.1}
                                        className={`bg-white p-6 rounded-2xl border border-slate-100 shadow-lg hover:shadow-xl transition-shadow border-t-4 ${theme.border.replace('border', 'border-t')}`}
                                        style={{ borderTopColor: `var(--${color}-500)` }}
                                    >
                                        <div className="flex justify-between items-center mb-6">
                                            <h2 className={`text-xl font-bold capitalize ${theme.text}`}>{label}</h2>
                                            <div className={`text-2xl font-bold ${theme.text}`}>{data.score}/100</div>
                                        </div>

                                        <div className="space-y-3">
                                            {data.findings?.map((finding: string, i: number) => (
                                                <div key={i} className="flex items-start gap-3">
                                                    <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${theme.bg.replace('bg-', 'bg-').replace('50', '500')}`} />
                                                    <p className="text-slate-700 text-sm leading-relaxed">{finding}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </FadeIn>
                                );
                            })}
                        </div>
                    ) : (
                        // Fallback for old reports
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <FadeIn delay={0.2} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-lg">
                                <h2 className="text-xl font-semibold mb-4 text-emerald-600">Strengths</h2>
                                <ul className="space-y-3">
                                    {content.strengths?.map((item: string, i: number) => (
                                        <li key={i} className="flex items-start gap-2 text-slate-700">
                                            <span className="text-emerald-500 font-bold">✓</span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </FadeIn>
                            <FadeIn delay={0.3} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-lg">
                                <h2 className="text-xl font-semibold mb-4 text-red-600">Areas for Improvement</h2>
                                <ul className="space-y-3">
                                    {content.weaknesses?.map((item: string, i: number) => (
                                        <li key={i} className="flex items-start gap-2 text-slate-700">
                                            <span className="text-red-500 font-bold">!</span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </FadeIn>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
