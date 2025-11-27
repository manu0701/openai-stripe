'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface CircularScoreProps {
    score: number;
    size?: number;
    strokeWidth?: number;
}

export default function CircularScore({ score, size = 200, strokeWidth = 16 }: CircularScoreProps) {
    const [progress, setProgress] = useState(0);

    // Determine color based on score
    const getColor = (score: number) => {
        if (score < 40) return {
            gradient: ['#dc2626', '#ef4444', '#f87171'], // red shades
            text: 'text-red-500',
            glow: 'shadow-red-200'
        };
        if (score < 70) return {
            gradient: ['#f59e0b', '#fbbf24', '#fcd34d'], // yellow/amber shades
            text: 'text-yellow-500',
            glow: 'shadow-yellow-200'
        };
        return {
            gradient: ['#10b981', '#34d399', '#6ee7b7'], // green/emerald shades
            text: 'text-emerald-500',
            glow: 'shadow-emerald-200'
        };
    };

    const colors = getColor(score);
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    useEffect(() => {
        const timer = setTimeout(() => {
            setProgress(score);
        }, 200);
        return () => clearTimeout(timer);
    }, [score]);

    return (
        <div className="relative inline-flex items-center justify-center">
            <svg
                width={size}
                height={size}
                className="transform -rotate-90"
            >
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#e2e8f0"
                    strokeWidth={strokeWidth}
                    fill="none"
                />

                {/* Gradient definition */}
                <defs>
                    <linearGradient id={`scoreGradient-${score}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={colors.gradient[0]} />
                        <stop offset="50%" stopColor={colors.gradient[1]} />
                        <stop offset="100%" stopColor={colors.gradient[2]} />
                    </linearGradient>
                </defs>

                {/* Animated progress circle */}
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={`url(#scoreGradient-${score})`}
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeLinecap="round"
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{
                        duration: 1.5,
                        ease: "easeInOut",
                        delay: 0.2
                    }}
                    style={{
                        strokeDasharray: circumference,
                    }}
                />
            </svg>

            {/* Score text in center */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                    className={`text-6xl font-bold ${colors.text}`}
                >
                    {score}
                </motion.div>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.5 }}
                    className="text-sm text-slate-500 font-medium mt-1"
                >
                    / 100
                </motion.div>
            </div>

            {/* Subtle glow effect */}
            <div className={`absolute inset-0 rounded-full blur-2xl opacity-20 ${colors.glow} -z-10`}
                style={{
                    background: `radial-gradient(circle, ${colors.gradient[1]} 0%, transparent 70%)`
                }}
            />
        </div>
    );
}
