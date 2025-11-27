'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

import FadeIn from '@/app/components/FadeIn';

export default function AuthPage() {
    // ... existing state ...
    const [isLogin, setIsLogin] = useState(true);
    const [rememberMe, setRememberMe] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const savedEmail = localStorage.getItem('rememberedEmail');
        if (savedEmail) {
            setEmail(savedEmail);
            setRememberMe(true);
        }
    }, []);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            if (isLogin) {
                // Login
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });

                if (error) throw error;

                if (rememberMe) {
                    localStorage.setItem('rememberedEmail', email);
                } else {
                    localStorage.removeItem('rememberedEmail');
                }

                router.push('/dashboard');
            } else {
                // Signup
                if (password !== confirmPassword) {
                    setMessage('Passwords do not match');
                    setLoading(false);
                    return;
                }

                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                });

                if (error) throw error;
                setMessage('Check your email to confirm your account!');
            }
        } catch (error: unknown) {
            setMessage(error instanceof Error ? error.message : 'An unknown error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-4 font-sans selection:bg-primary-light selection:text-white">
            {/* Background Decor matching Landing Page */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full" />
                <div className="absolute bottom-[0%] right-[0%] w-[40%] h-[40%] bg-blue-200/20 blur-[120px] rounded-full" />
            </div>

            <FadeIn className="w-full max-w-md bg-white rounded-3xl shadow-card overflow-hidden border border-neutral-light relative z-10">
                {/* Header / Toggle */}
                <div className="p-8 pb-0">
                    <div className="flex justify-center mb-6">
                        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
                                ✓
                            </div>
                            <span className="font-bold text-xl tracking-tight text-neutral-black font-heading">LaunchCheck</span>
                        </Link>
                    </div>

                    <h1 className="text-2xl font-bold text-center mb-8 text-neutral-black font-heading">
                        {isLogin ? 'Welcome Back' : 'Create Account'}
                    </h1>

                    <div className="bg-neutral-bg-secondary p-1 rounded-full flex relative mb-8">
                        <motion.div
                            className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-full shadow-sm border border-neutral-light z-10"
                            animate={{ x: isLogin ? 0 : '100%' }}
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        />
                        <button
                            onClick={() => setIsLogin(true)}
                            className={`flex-1 py-2 text-sm font-semibold rounded-full relative z-20 transition-colors ${isLogin ? 'text-neutral-black' : 'text-neutral-medium hover:text-neutral-dark'
                                }`}
                        >
                            Login
                        </button>
                        <button
                            onClick={() => setIsLogin(false)}
                            className={`flex-1 py-2 text-sm font-semibold rounded-full relative z-20 transition-colors ${!isLogin ? 'text-neutral-black' : 'text-neutral-medium hover:text-neutral-dark'
                                }`}
                        >
                            Signup
                        </button>
                    </div>
                </div>

                {/* Form */}
                <div className="px-8 pb-8">
                    <form onSubmit={handleAuth} className="space-y-5">
                        <div>
                            <input
                                type="email"
                                name="email"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="Email Address"
                                className="w-full px-4 py-3 bg-neutral-bg-secondary border border-neutral-light rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-neutral-black placeholder:text-neutral-medium"
                            />
                        </div>
                        <div>
                            <input
                                type="password"
                                name="password"
                                autoComplete={isLogin ? "current-password" : "new-password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="Password"
                                className="w-full px-4 py-3 bg-neutral-bg-secondary border border-neutral-light rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-neutral-black placeholder:text-neutral-medium"
                            />
                        </div>

                        <AnimatePresence>
                            {!isLogin && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden"
                                >
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        autoComplete="new-password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required={!isLogin}
                                        placeholder="Confirm password"
                                        className="w-full px-4 py-3 bg-neutral-bg-secondary border border-neutral-light rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-neutral-black placeholder:text-neutral-medium mb-5"
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {isLogin && (
                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${rememberMe ? 'bg-primary border-primary' : 'bg-white border-neutral-light group-hover:border-primary'}`}>
                                        {rememberMe && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="hidden"
                                    />
                                    <span className="text-sm text-neutral-medium group-hover:text-neutral-black transition-colors">Remember me</span>
                                </label>
                                <button type="button" className="text-primary text-sm hover:underline font-medium">
                                    Forgot password?
                                </button>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold text-lg shadow-button transition-all transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading && (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            )}
                            {loading ? 'Processing...' : isLogin ? 'Login' : 'Signup'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-neutral-medium text-sm">
                            {isLogin ? "Not a member? " : "Already a member? "}
                            <button
                                onClick={() => setIsLogin(!isLogin)}
                                className="text-primary font-semibold hover:underline"
                            >
                                {isLogin ? 'Signup now' : 'Login now'}
                            </button>
                        </p>
                    </div>

                    {message && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`mt-6 p-4 rounded-xl text-center text-sm ${message.includes('Check')
                                ? 'bg-functional-success/10 text-functional-success border border-functional-success/20'
                                : 'bg-functional-error/10 text-functional-error border border-functional-error/20'
                                }`}
                        >
                            {message}
                        </motion.div>
                    )}
                </div>
            </FadeIn>
        </div>
    );
}
