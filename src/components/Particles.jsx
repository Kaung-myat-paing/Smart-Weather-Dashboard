import { useMemo } from 'react';

/**
 * Particles — ambient floating background circles.
 *
 * Fix vs. original: `Math.random()` was called directly in the render body,
 * meaning every parent re-render (e.g. loading state toggle) regenerated new
 * random positions and caused 14 DOM-element updates for a purely cosmetic
 * component. Memoised with useMemo so values are stable for the component lifetime.
 */
export default function Particles({ count = 12 }) {
    const particles = useMemo(
        () =>
            Array.from({ length: count }, (_, i) => ({
                id: i,
                size: Math.random() * 24 + 8,
                left: Math.random() * 100,
                top: Math.random() * 100,
                duration: Math.random() * 8 + 6,
                delay: Math.random() * 5,
                opacity: Math.random() * 0.15 + 0.05,
            })),
        [count],
    );

    return (
        <>
            {particles.map((p) => (
                <div
                    key={p.id}
                    aria-hidden="true"
                    className="particle"
                    style={{
                        width: p.size,
                        height: p.size,
                        left: `${p.left}%`,
                        top: `${p.top}%`,
                        animationDuration: `${p.duration}s`,
                        animationDelay: `${p.delay}s`,
                        opacity: p.opacity,
                    }}
                />
            ))}
        </>
    );
}
