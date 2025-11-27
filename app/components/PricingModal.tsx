'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';


interface PricingModalProps {
    isOpen: boolean;
    onClose: () => void;
    userEmail: string;
}

export default function PricingModal({ isOpen, onClose, userEmail }: PricingModalProps) {
    const [selectedPlan, setSelectedPlan] = useState<'starter' | 'professional' | 'enterprise'>('starter');
    const [loading, setLoading] = useState(false);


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

    const currentPlan = plans[selectedPlan];

    const handlePurchase = async () => {
        setLoading(true);
        try {
            // Call your payment API endpoint
            const response = await fetch('/api/create-checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    plan: selectedPlan,
                    email: userEmail,
                    amount: currentPlan.price,
                    credits: currentPlan.credits
                })
            });

            const data = await response.json();

            if (data.url) {
                // Redirect to payment page
                window.location.href = data.url;
            }
        } catch (error) {
            console.error('Payment error:', error);
            alert('Failed to process payment. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-neutral-black/50 backdrop-blur-sm"
                />

                {/* Modal */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-lg bg-white rounded-3xl shadow-card overflow-hidden border border-neutral-light"
                >
                    {/* Close button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 w-8 h-8 rounded-full bg-neutral-bg-secondary hover:bg-neutral-light flex items-center justify-center transition-colors z-10 text-neutral-medium"
                    >
                        ✕
                    </button>

                    <div className="p-8">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-neutral-black mb-2 font-heading">Choose Your Plan</h2>
                            <p className="text-neutral-medium">Get more credits to analyze more websites</p>
                        </div>

                        {/* Plan Toggle */}
                        <div className="bg-neutral-bg-secondary p-1 rounded-full flex relative mb-8">
                            <motion.div
                                className="absolute top-1 bottom-1 w-[calc(33.33%-4px)] bg-white rounded-full shadow-sm border border-neutral-light"
                                animate={{
                                    x: selectedPlan === 'starter' ? 0 :
                                        selectedPlan === 'professional' ? '100%' : '200%'
                                }}
                                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            />
                            <button
                                onClick={() => setSelectedPlan('starter')}
                                className={`flex-1 py-3 text-sm font-semibold rounded-full relative z-10 transition-colors ${selectedPlan === 'starter' ? 'text-neutral-black' : 'text-neutral-medium hover:text-neutral-dark'
                                    }`}
                            >
                                Starter
                            </button>
                            <button
                                onClick={() => setSelectedPlan('professional')}
                                className={`flex-1 py-3 text-sm font-semibold rounded-full relative z-10 transition-colors ${selectedPlan === 'professional' ? 'text-neutral-black' : 'text-neutral-medium hover:text-neutral-dark'
                                    }`}
                            >
                                Professional
                            </button>
                            <button
                                onClick={() => setSelectedPlan('enterprise')}
                                className={`flex-1 py-3 text-sm font-semibold rounded-full relative z-10 transition-colors ${selectedPlan === 'enterprise' ? 'text-neutral-black' : 'text-neutral-medium hover:text-neutral-dark'
                                    }`}
                            >
                                Enterprise
                            </button>
                        </div>

                        {/* Plan Details */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={selectedPlan}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-6"
                            >
                                {/* Price */}
                                <div className="text-center py-6 bg-primary/5 rounded-2xl border border-primary/10">
                                    <div className="flex items-baseline justify-center gap-2">
                                        <span className="text-5xl font-bold text-neutral-black">${currentPlan.price}</span>
                                        <span className="text-neutral-medium">USD</span>
                                    </div>
                                    <div className="mt-2 text-primary font-semibold text-lg">
                                        {currentPlan.credits} Credits
                                    </div>
                                    <div className="mt-1 text-sm text-neutral-medium">
                                        ${(currentPlan.price / currentPlan.credits).toFixed(2)} per credit
                                    </div>
                                </div>

                                {/* Features */}
                                <div>
                                    <h3 className="font-semibold text-neutral-black mb-3">What&apos;s included:</h3>
                                    <ul className="space-y-2">
                                        {currentPlan.features.map((feature, index) => (
                                            <motion.li
                                                key={index}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="flex items-start gap-3"
                                            >
                                                <div className="w-5 h-5 rounded-full bg-functional-success/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                    <svg className="w-3 h-3 text-functional-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                </div>
                                                <span className="text-neutral-dark text-sm">{feature}</span>
                                            </motion.li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Purchase Button */}
                                <button
                                    onClick={handlePurchase}
                                    disabled={loading}
                                    className="w-full py-4 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold text-lg shadow-button hover:shadow-card-hover transition-all transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loading && (
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    )}
                                    {loading ? 'Processing...' : `Buy ${currentPlan.credits} Credits`}
                                </button>

                                {/* Security note */}
                                <p className="text-xs text-center text-neutral-medium">
                                    🔒 Secure payment powered by Stripe
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
