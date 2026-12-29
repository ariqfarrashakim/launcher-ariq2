import { useEffect, useMemo, useRef, useState } from 'react';
import { CalculatorModal } from './components/CalculatorModal';
import { SettingsModal } from './components/SettingsModal';
import {
  DRAWER_APPS,
  formatClock,
  formatIndonesianDate,
  HOME_APPS,
  INITIAL_NOTIFICATIONS,
  type ScreenView,
  type ThemeMode,
} from './data/apps';
import { playKeyBeep } from './utils/calcEngine';

const STORAGE_THEME = 'calc_os_theme';
const STORAGE_GRID = 'calc_os_grid';
const STORAGE_24H = 'calc_os_24h';
const STORAGE_SOUND = 'calc_os_sound';

type ActiveModal =
  | { type: 'none' }
  | { type: 'launch'; appName: string }
  | { type: 'calculator' }
  | { type: 'settings' };

function readBool(key: string, fallback: boolean): boolean {
  try {
    const val = localStorage.getItem(key);
    if (val === null) return fallback;
    return val === '1';
  } catch {
    return fallback;
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenView>('lock');
  const [now, setNow] = useState<Date>(() => new Date());
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState<ActiveModal>({ type: 'none' });
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME) === 'mono' ? 'mono' : 'lcd';
    } catch {
      return 'lcd';
    }
  });
  const [showGrid, setShowGrid] = useState<boolean>(() => readBool(STORAGE_GRID, true));
  const [use24h, setUse24h] = useState<boolean>(() => readBool(STORAGE_24H, true));
  const [soundOn, setSoundOn] = useState<boolean>(() => readBool(STORAGE_SOUND, false));

  // Swipe-to-unlock state
  const dragStartX = useRef<number | null>(null);
  const unlockBarRef = useRef<HTMLButtonElement | null>(null);
  const [swipeProgress, setSwipeProgress] = useState(0);

  // Sync theme attribute & theme-color meta tag
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'lcd' ? '#c5ccb8' : '#111111');
    }
    try {
      localStorage.setItem(STORAGE_THEME, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GRID, showGrid ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, [showGrid]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_24H, use24h ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, [use24h]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SOUND, soundOn ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, [soundOn]);

  // Real-time 1s clock tick
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const beep = (freq = 1280) => {
    if (soundOn) playKeyBeep(freq, 14);
  };

  const toggleTheme = () => {
    beep(1400);
    setTheme((prev) => (prev === 'lcd' ? 'mono' : 'lcd'));
  };

  const goScreen = (next: ScreenView) => {
    beep(next === 'lock' ? 920 : 1280);
    setScreen(next);
    setSwipeProgress(0);
    dragStartX.current = null;
  };

  const launchApp = (launchName: string, action?: 'calculator' | 'settings') => {
    beep(1480);
    if (action === 'calculator') {
      setModal({ type: 'calculator' });
    } else if (action === 'settings') {
      setModal({ type: 'settings' });
    } else {
      setModal({ type: 'launch', appName: launchName });
    }
  };

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DRAWER_APPS;
    return DRAWER_APPS.filter((app) => app.name.toLowerCase().includes(q));
  }, [query]);

  // Global keyboard shortcuts when no modal/input captures focus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modal.type === 'calculator') return;

      if (modal.type === 'launch' || modal.type === 'settings') {
        if (e.key === 'Escape' || (modal.type === 'launch' && e.key === 'Enter')) {
          e.preventDefault();
          beep(920);
          setModal({ type: 'none' });
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (isTyping) {
        if (e.key === 'Escape') {
          (target as HTMLInputElement).blur();
          goScreen('home');
        }
        return;
      }

      if (screen === 'lock') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goScreen('home');
        }
        return;
      }

      if (screen === 'home') {
        const hit = HOME_APPS.find((a) => a.key === e.key);
        if (hit) {
          e.preventDefault();
          setPressedKey(hit.key);
          window.setTimeout(() => setPressedKey(null), 110);
          launchApp(hit.launchName, hit.action);
          return;
        }
        if (e.key === '=' || e.key.toLowerCase() === 'a') {
          e.preventDefault();
          goScreen('drawer');
        } else if (e.key.toLowerCase() === 'x' || e.key.toLowerCase() === 'l' || e.key === 'Escape') {
          e.preventDefault();
          goScreen('lock');
        }
        return;
      }

      if (screen === 'drawer' && e.key === 'Escape') {
        e.preventDefault();
        goScreen('home');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleUnlockPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragStartX.current = e.clientX;
    setSwipeProgress(0);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture failures on older browsers
    }
  };

  const handleUnlockPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartX.current === null || !unlockBarRef.current) return;
    const width = Math.max(unlockBarRef.current.clientWidth, 120);
    const dx = Math.max(0, e.clientX - dragStartX.current);
    const ratio = Math.min(1, dx / (width * 0.55));
    setSwipeProgress(ratio);
  };

  const handleUnlockPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    // Allow either a simple tap/click (< 12px) or swipe right (>= 55% threshold)
    if (dx < 12 || swipeProgress >= 0.55) {
      goScreen('home');
    } else {
      setSwipeProgress(0);
    }
  };

  const lockClock = formatClock(now, use24h, true);
  const homeClock = formatClock(now, use24h, false);
  const dateLabel = formatIndonesianDate(now);

  const filledBlocks = Math.round(swipeProgress * 12);
  const swipeBarText =
    swipeProgress > 0.05
      ? `[${'>'.repeat(filledBlocks)}${'-'.repeat(12 - filledBlocks)}]`
      : null;

  return (
    <div className="calc-viewport w-full min-h-[100dvh] flex items-center justify-center">
      <div className="calc-shell">
        {showGrid && <div className="lcd-grid-overlay" aria-hidden="true" />}

        {/* Top Calculator Status Bar */}
        <header className="shrink-0 z-10">
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b-2 border-lcd-fg text-[15px] leading-none tracking-wide whitespace-nowrap">
            <span>SIGNAL [||||]</span>
            <span>WIFI [ON]</span>
            <span>BAT [85%]</span>
          </div>
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-lcd-fg text-base leading-none">
            <span className="tracking-widest whitespace-nowrap">
              CALC-OS · {screen === 'lock' ? 'LOCK' : screen === 'home' ? 'HOME' : 'APPS'}
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              className="calc-key px-2.5 min-h-[30px] text-[15px] leading-none tracking-wide whitespace-nowrap shrink-0"
              aria-label="Ganti tema LCD atau Mono Inverted"
            >
              {theme === 'lcd' ? '[MODE: LCD]' : '[MODE: MONO]'}
            </button>
          </div>
        </header>

        {/* MAIN VIEWPORT (Instant switching — zero transition overhead) */}
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden relative z-10">
          {screen === 'lock' && (
            <section className="flex-1 flex flex-col justify-between p-4 gap-4 overflow-hidden">
              <div className="my-auto flex flex-col gap-5">
                <div className="border-2 border-lcd-fg bg-lcd-alt px-3 py-6 text-center">
                  <div className="flex items-baseline justify-center gap-1.5">
                    <span className="text-[clamp(3.1rem,15vw,4.35rem)] leading-none tracking-[0.06em] tabular-nums">
                      {lockClock.time}
                    </span>
                    {lockClock.suffix && (
                      <span className="text-xl leading-none tracking-wider">{lockClock.suffix}</span>
                    )}
                  </div>
                  <div className="mt-3 pt-2 border-t border-lcd-fg text-xl leading-none tracking-[0.12em]">
                    {dateLabel}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {INITIAL_NOTIFICATIONS.map((notif) => (
                    <button
                      key={notif.id}
                      type="button"
                      onClick={() => launchApp(notif.launchName)}
                      className="calc-key w-full min-h-[44px] px-3 py-2 flex items-center justify-between text-lg leading-none tracking-wide text-left"
                    >
                      <span className="truncate">{notif.text}</span>
                      <span className="shrink-0 ml-2">&gt;</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="shrink-0 flex flex-col gap-1.5">
                <button
                  ref={unlockBarRef}
                  type="button"
                  onPointerDown={handleUnlockPointerDown}
                  onPointerMove={handleUnlockPointerMove}
                  onPointerUp={handleUnlockPointerUp}
                  onPointerCancel={() => {
                    dragStartX.current = null;
                    setSwipeProgress(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      goScreen('home');
                    }
                  }}
                  className="calc-key-inv w-full min-h-[54px] px-4 py-3 text-xl leading-none tracking-[0.1em] flex items-center justify-center touch-none"
                >
                  {swipeBarText ?? '[ > ] UNLOCK SYSTEM'}
                </button>
                <div className="text-center text-sm leading-none tracking-wider opacity-75">
                  TAP ATAU GESER KANAN
                </div>
              </div>
            </section>
          )}

          {screen === 'home' && (
            <section className="flex-1 flex flex-col justify-between p-3 gap-3 overflow-hidden">
              <div className="shrink-0 border-2 border-lcd-fg bg-lcd-alt px-3 py-2.5 flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1 leading-none">
                  <span className="text-[2.2rem] tracking-[0.06em] tabular-nums">{homeClock.time}</span>
                  {homeClock.suffix && <span className="text-base">{homeClock.suffix}</span>}
                </div>
                <span className="text-base leading-none tracking-wider whitespace-nowrap">{dateLabel}</span>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-3 gap-2.5">
                {HOME_APPS.map((app) => (
                  <button
                    key={app.key}
                    type="button"
                    data-pressed={pressedKey === app.key ? 'true' : undefined}
                    onClick={() => launchApp(app.launchName, app.action)}
                    className="calc-key w-full h-full min-h-[76px] p-2.5 flex flex-col justify-between text-left"
                  >
                    <div className="w-full flex items-center justify-between text-base leading-none">
                      <span>[{app.key}]</span>
                      <span className="opacity-75">{app.code}</span>
                    </div>
                    <div className="text-[1.35rem] leading-tight tracking-wide uppercase truncate">
                      {app.label}
                    </div>
                  </button>
                ))}
              </div>

              <nav
                className="shrink-0 grid grid-cols-2 gap-2.5 pt-0.5"
                aria-label="Navigasi utama"
              >
                <button
                  type="button"
                  onClick={() => goScreen('drawer')}
                  className="calc-key w-full min-h-[48px] px-2 text-lg leading-none tracking-wider whitespace-nowrap"
                >
                  [=] ALL APPS
                </button>
                <button
                  type="button"
                  onClick={() => goScreen('lock')}
                  className="calc-key w-full min-h-[48px] px-2 text-lg leading-none tracking-wider whitespace-nowrap"
                >
                  [X] LOCK
                </button>
              </nav>
            </section>
          )}

          {screen === 'drawer' && (
            <section className="flex-1 min-h-0 flex flex-col p-3 gap-2.5 overflow-hidden">
              <div className="shrink-0 flex items-stretch gap-1.5">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="CARI APP..."
                  aria-label="Cari aplikasi"
                  autoComplete="off"
                  spellCheck={false}
                  className="calc-input flex-1 min-w-0 min-h-[44px] px-3 text-xl tracking-wide uppercase"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      beep(960);
                      setQuery('');
                    }}
                    className="calc-key px-3 min-h-[44px] text-lg shrink-0"
                    aria-label="Hapus pencarian"
                  >
                    [X]
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between px-0.5 text-sm leading-none tracking-wider opacity-80">
                <span>DAFTAR APLIKASI</span>
                <span>{filteredApps.length} / {DRAWER_APPS.length}</span>
              </div>

              <div className="flex-1 min-h-0 border-2 border-lcd-fg lcd-scroll bg-lcd">
                {filteredApps.length === 0 ? (
                  <div className="p-4 text-lg tracking-wide text-center">
                    [!] APP TIDAK DITEMUKAN
                  </div>
                ) : (
                  <ul className="m-0 p-0 list-none">
                    {filteredApps.map((app, index) => (
                      <li key={app.name} className="border-b border-lcd-fg last:border-b-0">
                        <button
                          type="button"
                          onClick={() => launchApp(app.launchName, app.action)}
                          className="w-full min-h-[46px] px-3 flex items-center justify-between gap-2 bg-lcd text-lcd-fg active:bg-lcd-fg active:text-lcd-bg hover:bg-lcd-alt text-left text-xl leading-none tracking-wide cursor-pointer touch-manipulation"
                        >
                          <span className="truncate">
                            <span className="inline-block w-8 opacity-70 tabular-nums text-base">
                              {index + 1 < 10 ? `0${index + 1}` : index + 1}.
                            </span>
                            {app.name.toUpperCase()}
                          </span>
                          <span className="shrink-0 text-base">&gt;</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={() => goScreen('home')}
                className="calc-key shrink-0 w-full min-h-[48px] text-lg leading-none tracking-wider"
              >
                [&lt;] KEMBALI
              </button>
            </section>
          )}
        </main>

        {/* DOS / Calculator Launch Popup Modal */}
        {modal.type === 'launch' && (
          <div
            className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-lcd"
            role="dialog"
            aria-modal="true"
            aria-label={`Membuka ${modal.appName}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                beep(960);
                setModal({ type: 'none' });
              }
            }}
          >
            <div className="w-full border-2 border-lcd-fg bg-lcd">
              <div className="flex items-center justify-between px-3 py-2 bg-lcd-fg text-lcd-bg text-base tracking-wider">
                <span>CALC-OS</span>
                <button
                  type="button"
                  onClick={() => {
                    beep(960);
                    setModal({ type: 'none' });
                  }}
                  className="px-2 min-h-[28px] border border-lcd-bg bg-lcd-fg text-lcd-bg active:bg-lcd active:text-lcd-fg text-sm cursor-pointer"
                  aria-label="Tutup dialog"
                >
                  [X]
                </button>
              </div>
              <div className="p-4 flex flex-col gap-4">
                <div className="text-xl leading-snug tracking-wide break-words">
                  MEMBUKA: [{modal.appName}]...
                </div>
                <div className="text-base leading-none tracking-wider opacity-80">
                  PROSES: OK [##########]
                </div>
                <button
                  type="button"
                  onClick={() => {
                    beep(960);
                    setModal({ type: 'none' });
                  }}
                  className="calc-key-inv w-full min-h-[44px] text-lg tracking-widest"
                  autoFocus
                >
                  [OK]
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Functional Mini Calculator Modal */}
        {modal.type === 'calculator' && (
          <CalculatorModal onClose={() => setModal({ type: 'none' })} onBeep={beep} />
        )}

        {/* Settings Modal */}
        {modal.type === 'settings' && (
          <SettingsModal
            theme={theme}
            showGrid={showGrid}
            use24h={use24h}
            soundOn={soundOn}
            onToggleTheme={toggleTheme}
            onToggleGrid={() => setShowGrid((prev) => !prev)}
            onToggle24h={() => setUse24h((prev) => !prev)}
            onToggleSound={() => setSoundOn((prev) => !prev)}
            onClose={() => setModal({ type: 'none' })}
            onBeep={beep}
          />
        )}
      </div>
    </div>
  );
}
