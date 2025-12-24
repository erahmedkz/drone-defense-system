// src/components/common/Skeleton.tsx
// Skeleton loading components for content placeholders

import { motion } from 'framer-motion';

interface SkeletonProps {
    className?: string;
    animate?: boolean;
    style?: React.CSSProperties;
}

/**
 * Basic skeleton line
 */
export function Skeleton({ className = '', animate = true, style }: SkeletonProps) {
    const baseClass = 'rounded bg-bg-tertiary';

    if (!animate) {
        return <div className={`${baseClass} ${className}`} style={style} />;
    }

    return (
        <motion.div
            className={`${baseClass} ${className}`}
            style={style}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
    );
}

/**
 * Skeleton for text lines
 */
export function SkeletonText({ lines = 3, className = '' }: { lines?: number; className?: string }) {
    return (
        <div className={`flex flex-col gap-2 ${className}`}>
            {Array.from({ length: lines }).map((_, i) => (
                <Skeleton
                    key={i}
                    className={`h-4 ${i === lines - 1 ? 'w-3/4' : 'w-full'}`}
                />
            ))}
        </div>
    );
}

/**
 * Skeleton for table rows
 */
export function SkeletonTableRow({ columns = 5 }: { columns?: number }) {
    return (
        <tr className="border-b border-border-default">
            {Array.from({ length: columns }).map((_, i) => (
                <td key={i} className="px-4 py-3">
                    <Skeleton className="h-4 w-full" />
                </td>
            ))}
        </tr>
    );
}

/**
 * Skeleton for cards
 */
export function SkeletonCard({ className = '' }: { className?: string }) {
    return (
        <div className={`rounded-lg border border-border-default bg-bg-secondary p-4 ${className}`}>
            <div className="flex items-start gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-1">
                    <Skeleton className="mb-2 h-5 w-1/3" />
                    <SkeletonText lines={2} />
                </div>
            </div>
        </div>
    );
}

/**
 * Skeleton for map placeholder
 */
export function SkeletonMap({ className = '' }: { className?: string }) {
    return (
        <div className={`relative overflow-hidden rounded-lg bg-bg-tertiary ${className}`}>
            <Skeleton className="absolute inset-0" animate={false} />
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-text-secondary">
                    <motion.div
                        className="h-8 w-8 rounded-full border-2 border-cyan/30 border-t-cyan"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    />
                    <span className="font-rajdhani text-sm">Loading map...</span>
                </div>
            </div>
        </div>
    );
}

/**
 * Skeleton for chart placeholder
 */
export function SkeletonChart({ className = '' }: { className?: string }) {
    return (
        <div className={`relative overflow-hidden rounded-lg bg-bg-tertiary p-4 ${className}`}>
            <div className="mb-4 flex items-center justify-between">
                <Skeleton className="h-5 w-1/4" />
                <Skeleton className="h-4 w-16" />
            </div>
            <div className="flex h-48 items-end justify-around gap-2">
                {Array.from({ length: 7 }).map((_, i) => (
                    <Skeleton
                        key={i}
                        className="w-8"
                        style={{ height: `${30 + Math.random() * 70}%` }}
                    />
                ))}
            </div>
        </div>
    );
}

export default Skeleton;
