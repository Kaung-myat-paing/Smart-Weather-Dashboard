export default function UnitToggle({ unit, onChange }) {
    const isCelsius = unit === 'metric';

    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
            }}
        >
            <span
                style={{
                    fontSize: 14,
                    fontWeight: isCelsius ? 700 : 400,
                    color: isCelsius ? '#fff' : 'rgba(255,255,255,0.55)',
                    transition: 'all 0.25s',
                    cursor: 'pointer',
                    userSelect: 'none',
                }}
                onClick={() => onChange('metric')}
            >
                °C
            </span>

            {/* Toggle track */}
            <div
                className={`toggle-track ${!isCelsius ? 'active' : ''}`}
                onClick={() => onChange(isCelsius ? 'imperial' : 'metric')}
                role="switch"
                aria-checked={!isCelsius}
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onChange(isCelsius ? 'imperial' : 'metric')}
            >
                <div className={`toggle-thumb ${!isCelsius ? 'active' : ''}`} />
            </div>

            <span
                style={{
                    fontSize: 14,
                    fontWeight: !isCelsius ? 700 : 400,
                    color: !isCelsius ? '#fff' : 'rgba(255,255,255,0.55)',
                    transition: 'all 0.25s',
                    cursor: 'pointer',
                    userSelect: 'none',
                }}
                onClick={() => onChange('imperial')}
            >
                °F
            </span>
        </div>
    );
}
