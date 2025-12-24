// src/components/common/LoadingSpinner.tsx
// Loading spinner component with various sizes and styles

import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    label?: string;
}

const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
};

export function LoadingSpinner({ size = 'md', className = '', label }: LoadingSpinnerProps) {
    return (
        <div className={`flex flex-col items-center justify-center gap-2 ${className}`}>
            <motion.div
                className={`${sizeMap[size]} rounded-full border-2 border-cyan/30 border-t-cyan`}
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
            {label && (
                <span className="font-rajdhani text-sm text-text-secondary">{label}</span>
            )}
        </div>
    );
}

/**
 * Full page loading overlay
 */
export function LoadingOverlay({ label = 'Loading...' }: { label?: string }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-primary/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
                <LoadingSpinner size="lg" />
                <span className="font-rajdhani text-lg text-text-primary">{label}</span>
            </div>
        </div>
    );
}

/**
 * Inline loading indicator (for buttons, etc.)
 */
export function LoadingDots({ className = '' }: { className?: string }) {
    return (
        <span className={`inline-flex gap-1 ${className}`}>
            {[0, 1, 2].map((i) => (
                <motion.span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-current"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                />
            ))}
        </span>
    );
}

export default LoadingSpinner;
