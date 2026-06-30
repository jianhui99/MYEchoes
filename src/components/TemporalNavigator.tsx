function fmtFull(ym: string) {
  const [year, month] = ym.split('-').map(Number);
  const d = new Date(year, month - 1, 1);
  return `${year} ${d.toLocaleString('en', { month: 'short' })}`;
}

function fmtShort(ym: string) {
  const [year, month] = ym.split('-').map(Number);
  const d = new Date(year, month - 1, 1);
  return d.toLocaleString('en', { month: 'short' });
}

interface Props {
  months: string[];
  currentYearMonth: string;
  onNavigate: (ym: string) => void;
}

export function TemporalNavigator({ months, currentYearMonth, onNavigate }: Props) {
  return (
    <nav
      style={{
        position: 'fixed',
        right: 28,
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        pointerEvents: 'auto',
      }}
    >
      {months.map((ym, i) => {
        const isActive = ym === currentYearMonth;
        return (
          <div key={ym} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            {i > 0 && (
              <div
                style={{
                  width: 1,
                  height: 14,
                  background: 'rgba(255,255,255,0.12)',
                  alignSelf: 'flex-end',
                  marginRight: 3,
                }}
              />
            )}
            <button
              onClick={() => onNavigate(ym)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '3px 0',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                transition: 'opacity 0.2s',
              }}
            >
              <span
                style={{
                  fontFamily: '"Caveat", cursive',
                  fontSize: isActive ? 15 : 12,
                  color: isActive ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.35)',
                  transition: 'font-size 0.25s, color 0.25s',
                  letterSpacing: '0.04em',
                  whiteSpace: 'nowrap',
                }}
              >
                {isActive ? fmtFull(ym) : fmtShort(ym)}
              </span>
              <div
                style={{
                  width: isActive ? 7 : 4,
                  height: isActive ? 7 : 4,
                  borderRadius: '50%',
                  background: isActive ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.28)',
                  transition: 'all 0.25s',
                  flexShrink: 0,
                }}
              />
            </button>
          </div>
        );
      })}
    </nav>
  );
}
