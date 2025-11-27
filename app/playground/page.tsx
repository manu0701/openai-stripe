'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function Playground() {
    const [prompt, setPrompt] = useState('');
    const [response, setResponse] = useState('');
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        if (!prompt) return;
        setLoading(true);
        setResponse('');

        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt }),
            });

            const data = await res.json();
            if (data.result) {
                setResponse(data.result);
            } else if (data.error) {
                setResponse(`Error: ${JSON.stringify(data.error)}`);
            }
        } catch (_error) {
            setResponse('An error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white p-8">
            <div className="max-w-4xl mx-auto">
                <header className="mb-12 flex justify-between items-center">
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                        AI Playground
                    </h1>
                    <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                        ← Back to Home
                    </Link>
                </header>

                <main className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Input Section */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700"
                    >
                        <h2 className="text-xl font-semibold mb-4 text-blue-300">Input</h2>
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Enter your prompt here..."
                            className="w-full h-64 bg-slate-900 rounded-xl p-4 text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                        />
                        <button
                            onClick={handleGenerate}
                            disabled={loading || !prompt}
                            className="mt-4 w-full py-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Generating...' : 'Generate Response'}
                        </button>
                    </motion.div>

                    {/* Output Section */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700"
                    >
                        <h2 className="text-xl font-semibold mb-4 text-emerald-300">Output</h2>
                        <div className="w-full h-64 bg-slate-900 rounded-xl p-4 text-slate-200 overflow-y-auto whitespace-pre-wrap">
                            {response ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                >
                                    {response}
                                </motion.div>
                            ) : (
                                <span className="text-slate-600 italic">Response will appear here...</span>
                            )}
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
