'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface FadeInProps {
    children: ReactNode;
    delay?: number;
    className?: string;
    direction?: 'up' | 'down' | 'left' | 'right' | 'none';
    style?: React.CSSProperties;
}

export default function FadeIn({ children, delay = 0, className = '', direction = 'up', style }: FadeInProps) {
    const directions = {
        up: { y: 20, x: 0 },
        down: { y: -20, x: 0 },
        left: { x: 20, y: 0 },
        right: { x: -20, y: 0 },
        none: { x: 0, y: 0 },
    };

    return (
        <motion.div
            initial={{ opacity: 0, ...directions[direction] }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, margin: "-10px" }}
            transition={{
                duration: 0.4,
                delay: delay,
                ease: [0.25, 0.1, 0.25, 1.0] // Soft ease-out
            }}
            className={className}
            style={style}
        >
            {children}
        </motion.div>
    );
}
