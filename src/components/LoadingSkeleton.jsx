/** Skeleton loading state that mirrors the WeatherCard layout */
export default function LoadingSkeleton() {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
            {/* Main card skeleton */}
            <div
                className="glass-card"
                style={{ borderRadius: 28, padding: '36px 40px' }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div className="skeleton" style={{ width: 200, height: 40 }} />
                        <div className="skeleton" style={{ width: 120, height: 18 }} />
                        <div style={{ marginTop: 8 }}>
                            <div className="skeleton" style={{ width: 160, height: 80 }} />
                        </div>
                        <div className="skeleton" style={{ width: 180, height: 24 }} />
                    </div>
                    <div className="skeleton" style={{ width: 120, height: 120, borderRadius: '50%' }} />
                </div>

                <div
                    style={{
                        margin: '28px 0 24px',
                        height: 1,
                        background: 'rgba(255,255,255,0.12)',
                    }}
                />

                <div className="metrics-grid">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div
                            key={i}
                            className="skeleton"
                            style={{ height: 72, borderRadius: 16 }}
                        />
                    ))}
                </div>
            </div>

            {/* Forecast skeleton */}
            <div
                className="glass-card"
                style={{ borderRadius: 24, padding: '24px 28px' }}
            >
                <div className="skeleton" style={{ width: 140, height: 16, marginBottom: 16 }} />
                <div className="forecast-grid">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="skeleton" style={{ height: 160, borderRadius: 16 }} />
                    ))}
                </div>
            </div>
        </div>
    );
}
