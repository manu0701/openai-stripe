'use client';

import Lottie from 'lottie-react';
import loadingAnimation from '@/public/animations/loading.json';

export default function LoadingSpinner() {
    return (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
            <div className="w-64 h-64">
                <Lottie animationData={loadingAnimation} loop={true} />
            </div>
            <p className="text-neutral-medium font-medium mt-4 animate-pulse">Analyzing website...</p>
        </div>
    );
}
