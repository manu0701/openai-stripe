'use client';

import { useState, useEffect, Suspense, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';
import Image from 'next/image';
import { User } from '@supabase/supabase-js';

import FadeIn from '@/app/components/FadeIn';

function HomeContent() {
  const searchParams = useSearchParams();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const supabase = useMemo(() => createClient(), []);

  const plans = {
    starter: {
        name: 'Starter',
        price: 1,
        credits: 10,
        features: [
            'Basic website analysis',
            'SEO score overview',
            'Accessibility check',
            'Content quality review',
            'Security basics'
        ]
    },
    professional: {
        name: 'Professional',
        price: 5,
        credits: 100,
        features: [
            'Deep website analysis',
            'Advanced SEO insights',
            'Comprehensive accessibility audit',
            'Detailed content recommendations',
            'Full security scan',
            'Priority support',
            'Export reports (PDF)'
        ]
    },
    enterprise: {
        name: 'Enterprise',
        price: 10,
        credits: 500,
        features: [
            'Everything in Professional',
            'Maximum credits',
            'Bulk analysis ready',
            'API Access (Coming soon)',
            'Dedicated support'
        ]
    }
  };

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
      } catch (error) {
        console.error('Error checking user:', error);
      } finally {
        setLoading(false);
      }
    };
    
    // Set loading to true only briefly, don't block rendering
    setLoading(true);
    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (searchParams.get('message') === 'logged_out') {
      setToastMessage('Logged out successfully');
      setTimeout(() => {
        setToastMessage('');
      }, 3000);
    }
  }, [searchParams]);



  return (
    <div className="min-h-screen bg-neutral-bg text-neutral-black font-sans selection:bg-primary-light selection:text-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-neutral-bg/80 backdrop-blur-md border-b border-neutral-light">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold shadow-lg">
              ✓
            </div>
            <span className="font-bold text-xl tracking-tight font-heading">LaunchCheck</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-neutral-medium hover:text-primary transition-colors font-medium">Features</a>
            <a href="#how-it-works" className="text-neutral-medium hover:text-primary transition-colors font-medium">How it Works</a>
            <a href="#pricing" className="text-neutral-medium hover:text-primary transition-colors font-medium">Pricing</a>
          </div>
          <div className="flex items-center gap-4">
            {loading ? (
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            ) : user ? (
              <div className="flex items-center gap-4">
                <Link
                  href="/dashboard"
                  className="px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-lg font-bold transition-all shadow-button hover:shadow-card-hover transform hover:-translate-y-0.5"
                >
                  Go to Dashboard
                </Link>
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
            ) : (
              <>
                <Link href="/login" className="text-neutral-black font-medium hover:text-primary transition-colors">
                  Log in
                </Link>
                <Link
                  href="/login"
                  className="px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-lg font-bold transition-all shadow-button hover:shadow-card-hover transform hover:-translate-y-0.5"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-bg-secondary border border-neutral-light text-primary font-bold text-sm mb-6">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
              </span>
              AI-Powered Launch Analysis
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight mb-6 text-neutral-black font-heading">
              Launch with <br />
              <span className="text-primary">Confidence</span>
            </h1>
            <p className="text-xl text-neutral-medium mb-8 leading-relaxed max-w-lg">
              Don&apos;t let a small mistake ruin your big day. Our AI analyzes your website for SEO, accessibility, and performance issues in seconds.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              {user ? (
                <Link
                  href="/dashboard"
                  className="px-8 py-4 bg-primary hover:bg-primary-dark text-white rounded-lg font-bold text-lg transition-all shadow-button hover:shadow-card-hover transform hover:-translate-y-1 text-center"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="px-8 py-4 bg-primary hover:bg-primary-dark text-white rounded-lg font-bold text-lg transition-all shadow-button hover:shadow-card-hover transform hover:-translate-y-1 text-center"
                >
                  Analyze My Site
                </Link>
              )}

            </div>
            <div className="mt-8 flex items-center gap-4 text-sm text-neutral-medium">
              <div className="flex -space-x-2">
                {[
                  'https://i.pravatar.cc/32?img=1',
                  'https://i.pravatar.cc/32?img=2',
                  'https://i.pravatar.cc/32?img=3',
                  'https://i.pravatar.cc/32?img=4',
                ].map((src, i) => (
                  <Image
                    key={i}
                    src={src}
                    alt={`Founder ${i + 1}`}
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-full border-2 border-white"
                  />
                ))}
              </div>
              <p>Trusted by 1,000+ founders</p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-primary opacity-10 blur-3xl rounded-full transform rotate-12 scale-75" />
            <FadeIn delay={0.2} className="relative bg-neutral-bg rounded-2xl shadow-card border border-neutral-light p-6 transform rotate-2 hover:rotate-0 transition-transform duration-500">
              <div className="flex items-center gap-4 mb-6 border-b border-neutral-light pb-4">
                <div className="w-3 h-3 rounded-full bg-functional-error" />
                <div className="w-3 h-3 rounded-full bg-functional-warning" />
                <div className="w-3 h-3 rounded-full bg-functional-success" />
                <div className="flex-1 bg-neutral-bg-secondary h-8 rounded-md mx-4" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-neutral-bg-secondary rounded-lg border border-neutral-light">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center text-primary">
                      ⚡️
                    </div>
                    <div>
                      <div className="font-bold text-neutral-black">Performance Score</div>
                      <div className="text-xs text-neutral-medium">Core Web Vitals</div>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-functional-success">98</div>
                </div>
                <div className="flex items-center justify-between p-4 bg-neutral-bg-secondary rounded-lg border border-neutral-light">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary-light flex items-center justify-center text-secondary">
                      🔍
                    </div>
                    <div>
                      <div className="font-bold text-neutral-black">SEO Optimization</div>
                      <div className="text-xs text-neutral-medium">Meta tags & Structure</div>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-primary">100</div>
                </div>
                <div className="h-32 bg-neutral-bg-secondary rounded-lg border border-neutral-light flex items-center justify-center text-neutral-medium">
                  Analyzing content structure...
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-neutral-bg-secondary">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-neutral-black mb-4 font-heading">Everything you need to launch</h2>
            <p className="text-neutral-medium text-lg">Comprehensive analysis tools to ensure your product makes a perfect first impression.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "🚀",
                title: "Launch Readiness",
                desc: "Get a comprehensive checklist of critical items before you hit publish."
              },
              {
                icon: "🎯",
                title: "SEO Optimization",
                desc: "Ensure your site is visible to search engines with proper meta tags and structure."
              },
              {
                icon: "⚡️",
                title: "Performance",
                desc: "Check load times and core web vitals to ensure a snappy user experience."
              }
            ].map((feature, i) => (
              <FadeIn key={i} delay={i * 0.1} className="bg-neutral-bg p-8 rounded-2xl shadow-card hover:shadow-card-hover transition-all border border-neutral-light">
                <div className="text-4xl mb-6">{feature.icon}</div>
                <h3 className="text-xl font-bold text-neutral-black mb-3 font-heading">{feature.title}</h3>
                <p className="text-neutral-medium leading-relaxed">{feature.desc}</p>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center mb-20">
            <div className="order-2 md:order-1">
              <div className="relative">
                <div className="absolute -inset-4 bg-primary opacity-20 blur-2xl rounded-full" />
                <div className="relative bg-neutral-bg p-8 rounded-2xl shadow-card border border-neutral-light">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-full h-10 bg-neutral-bg-secondary rounded-lg border border-neutral-light px-4 flex items-center text-neutral-medium text-sm">
                      https://your-startup.com
                    </div>
                    <button className="px-6 py-2 bg-primary text-white rounded-lg font-bold text-sm">
                      Analyze
                    </button>
                  </div>
                  <div className="space-y-2">
                    <div className="h-2 bg-neutral-bg-secondary rounded w-3/4" />
                    <div className="h-2 bg-neutral-bg-secondary rounded w-1/2" />
                  </div>
                </div>
              </div>
            </div>
            <div className="order-1 md:order-2">
              <div className="inline-block px-4 py-1 rounded-full bg-primary-light text-primary font-bold text-sm mb-4">Step 1</div>
              <h3 className="text-3xl font-bold text-neutral-black mb-4 font-heading">It starts with a URL</h3>
              <p className="text-neutral-medium text-lg leading-relaxed">
                Simply paste your landing page URL. No installation or code changes required. We scan your live site just like a user (and Google) sees it.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-block px-4 py-1 rounded-full bg-secondary-light text-secondary font-bold text-sm mb-4">Step 2</div>
              <h3 className="text-3xl font-bold text-neutral-black mb-4 font-heading">AI takes the wheel</h3>
              <p className="text-neutral-medium text-lg leading-relaxed">
                Our advanced AI models analyze your content, design, and code structure. It identifies missed opportunities, broken links, and SEO gaps that could hurt your launch.
              </p>
            </div>
            <div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-xl shadow-card border border-neutral-light">
                  <div className="text-primary text-2xl mb-2">🤖</div>
                  <div className="font-bold text-neutral-black">Content Analysis</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-card border border-neutral-light mt-8">
                  <div className="text-secondary text-2xl mb-2">🎨</div>
                  <div className="font-bold text-neutral-black">Design Check</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-card border border-neutral-light">
                  <div className="text-functional-success text-2xl mb-2">🔒</div>
                  <div className="font-bold text-neutral-black">Security Scan</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-card border border-neutral-light mt-8">
                  <div className="text-functional-warning text-2xl mb-2">📱</div>
                  <div className="font-bold text-neutral-black">Mobile Resp.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-neutral-bg-secondary">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-neutral-black mb-4 font-heading">Flexible pricing for any project</h2>
            <p className="text-neutral-medium text-lg">Pay for what you need. Upgrade, downgrade, or cancel anytime.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {Object.values(plans).map((plan, i) => (
              <FadeIn key={i} delay={i * 0.1} className={`bg-neutral-bg p-8 rounded-2xl shadow-card hover:shadow-card-hover transition-all border ${plan.name === 'Professional' ? 'border-primary' : 'border-neutral-light'}`}>
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-neutral-black mb-2 font-heading">{plan.name}</h3>
                  <p className="text-neutral-medium">{plan.name === 'Professional' ? 'For growing businesses' : plan.name === 'Starter' ? 'For personal projects' : 'For large-scale applications'}</p>
                </div>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-neutral-black">${plan.price}</span>
                  <span className="text-neutral-medium">/ {plan.credits} credits</span>
                </div>
                <Link href="/login" className={`w-full block text-center py-3 rounded-lg font-bold transition-all ${plan.name === 'Professional' ? 'bg-primary text-white hover:bg-primary-dark' : 'bg-neutral-bg-secondary text-neutral-dark hover:bg-neutral-light'}`}>
                  Get Started
                </Link>
                <ul className="mt-6 space-y-3 text-sm text-neutral-dark">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-functional-success/10 flex items-center justify-center flex-shrink-0">
                        <svg className="w-2.5 h-2.5 text-functional-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto bg-primary rounded-3xl p-12 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('/grid.svg')] opacity-10" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-bold mb-8 text-white font-heading">Ready to launch perfectly?</h2>
            <p className="text-white text-xl mb-10 max-w-2xl mx-auto">
              Join thousands of founders who use LaunchCheck to ensure their product launch is a success.
            </p>
            {user ? (
              <Link
                href="/dashboard"
                className="inline-block px-10 py-4 bg-neutral-bg text-primary rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-block px-10 py-4 bg-neutral-bg text-primary rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Get Started for Free
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-bg-secondary border-t border-neutral-light py-12 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
                ✓
              </div>
              <span className="font-bold text-xl font-heading text-neutral-black">LaunchCheck</span>
            </div>
            <p className="text-neutral-medium max-w-xs">
              The essential toolkit for every product launch. Analyze, optimize, and launch with confidence.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-neutral-black mb-4">Product</h4>
            <ul className="space-y-2 text-neutral-medium">
              <li><a href="#" className="hover:text-primary transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Case Studies</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-neutral-black mb-4">Company</h4>
            <ul className="space-y-2 text-neutral-medium">
              <li><a href="#" className="hover:text-primary transition-colors">About</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-neutral-light text-center text-neutral-medium text-sm">
          © 2025 LaunchCheck. All rights reserved.
        </div>
      </footer>

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-neutral-black text-white px-6 py-3 rounded-full shadow-lg"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-bg flex items-center justify-center text-neutral-medium">Loading...</div>}>
      <HomeContent />
    </Suspense>
  );
}
