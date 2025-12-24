// src/components/common/AnimatedProgressBar.tsx
// Progress bar with animation from 0 to target value

import { useEffect, useState, useRef } from 'react';

interface AnimatedProgressBarProps {
    value: number;
    max?: number;
    color?: string;
    backgroundColor?: string;
    height?: string;
    showLabel?: boolean;
    labelFormat?: (value: number, max: number) => string;
    duration?: number;
    className?: string;
}

export function AnimatedProgressBar({
    value,
    max = 100,
    color = 'var(--color-cyan)',
    backgroundColor = 'var(--bg-tertiary)',
    height = '8px',
    showLabel = false,
    labelFormat = (v, m) => `${Math.round((v / m) * 100)}%`,
    duration = 1000,
    className = '',
}: AnimatedProgressBarProps) {
    const [animatedValue, setAnimatedValue] = useState(0);
    const hasAnimated = useRef(false);

    useEffect(() => {
        if (hasAnimated.current) {
            setAnimatedValue(value);
            return;
        }

        hasAnimated.current = true;
        const startTime = Date.now();
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out quart
            const eased = 1 - Math.pow(1 - progress, 4);
            setAnimatedValue(value * eased);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }, [value, duration]);

    const percentage = Math.min((animatedValue / max) * 100, 100);

    return (
        <div className={`relative ${className}`}>
            <div
                className="w-full overflow-hidden rounded-full"
                style={{ backgroundColor, height }}
            >
                <div
                    className="h-full rounded-full transition-all"
                    style={{
                        width: `${percentage}%`,
                        backgroundColor: color,
                        boxShadow: `0 0 10px ${color}40`,
                    }}
                />
            </div>
            {showLabel && (
                <span className="absolute right-0 top-full mt-1 text-xs text-text-secondary">
                    {labelFormat(animatedValue, max)}
                </span>
            )}
        </div>
    );
}
