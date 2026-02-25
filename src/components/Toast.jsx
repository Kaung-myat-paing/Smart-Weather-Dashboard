import { useEffect, useRef, useState } from 'react';

const TITLES = {
    error: 'Error',
    warning: 'Warning',
    info: 'Notice',
    success: 'Success',
};

const ICONS = {
    error: '⚠️',
    warning: '⚠️',
    info: 'ℹ️',
    success: '✅',
};

/**
 * Toast — auto-dismissing notification.
 *
 * Fixes vs. original:
 *  - onClose is captured in a ref so the effect never has stale closure issues
 *    even if the parent recreates the callback on each render.
 *  - role="alert" + aria-live="assertive" so screen readers announce errors.
 *  - Close button has an aria-label.
 *  - Title is actually dynamic per `type`, not hardcoded to "City Not Found".
 */
export default function Toast({ message, type = 'error', onClose, durationMs = 4000 }) {
    const [visible, setVisible] = useState(false);
    // Store onClose in a ref so the effect doesn't need it in its dependency array
    const onCloseRef = useRef(onClose);
    useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

    useEffect(() => {
        if (!message) return;

        setVisible(true);

        const hideTimer = setTimeout(() => {
            setVisible(false);
        }, durationMs);

        // After the CSS fade-out (300 ms) — call onClose so parent clears the message
        const closeTimer = setTimeout(() => {
            onCloseRef.current?.();
        }, durationMs + 300);

        return () => {
            clearTimeout(hideTimer);
            clearTimeout(closeTimer);
        };
    }, [message, durationMs]);

    if (!message) return null;

    const dismiss = () => {
        setVisible(false);
        setTimeout(() => onCloseRef.current?.(), 300);
    };

    return (
        <div
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            style={{
                position: 'fixed',
                top: 24,
                right: 24,
                zIndex: 9999,
                transition: 'opacity 0.35s cubic-bezier(0.4,0,0.2,1), transform 0.35s cubic-bezier(0.4,0,0.2,1)',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0) scale(1)' : 'translateY(-16px) scale(0.96)',
                pointerEvents: visible ? 'auto' : 'none',
            }}
        >
            <div className="toast" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span aria-hidden="true" style={{ fontSize: 22 }}>{ICONS[type] ?? ICONS.error}</span>
                <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#fff' }}>
                        {TITLES[type] ?? TITLES.error}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 13, color: 'rgba(255,255,255,0.75)' }}>
                        {message}
                    </p>
                </div>
                <button
                    onClick={dismiss}
                    aria-label="Dismiss notification"
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'rgba(255,255,255,0.6)',
                        fontSize: 18,
                        lineHeight: 1,
                        padding: 4,
                    }}
                >
                    ×
                </button>
            </div>
        </div>
    );
}
