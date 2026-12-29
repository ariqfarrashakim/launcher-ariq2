import type { ThemeMode } from '../data/apps';
import { downloadStandaloneHtml } from '../utils/exportSingleHtml';

interface SettingsModalProps {
  theme: ThemeMode;
  showGrid: boolean;
  use24h: boolean;
  soundOn: boolean;
  onToggleTheme: () => void;
  onToggleGrid: () => void;
  onToggle24h: () => void;
  onToggleSound: () => void;
  onClose: () => void;
  onBeep: (freq?: number) => void;
}

export function SettingsModal({
  theme,
  showGrid,
  use24h,
  soundOn,
  onToggleTheme,
  onToggleGrid,
  onToggle24h,
  onToggleSound,
  onClose,
  onBeep,
}: SettingsModalProps) {
  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center p-3 bg-lcd"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Sistem"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onBeep(880);
          onClose();
        }
      }}
    >
      <div className="w-full border-2 border-lcd-fg bg-lcd">
        <div className="flex items-center justify-between px-3 py-2 bg-lcd-fg text-lcd-bg text-base tracking-wider">
          <span>PENGATURAN</span>
          <button
            type="button"
            onClick={() => {
              onBeep(880);
              onClose();
            }}
            className="px-2 min-h-[28px] border border-lcd-bg bg-lcd-fg text-lcd-bg active:bg-lcd active:text-lcd-fg text-sm cursor-pointer"
            aria-label="Tutup pengaturan"
          >
            [X]
          </button>
        </div>

        <div className="p-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              onBeep(1280);
              onToggleTheme();
            }}
            className="calc-key w-full min-h-[46px] px-3 flex items-center justify-between text-base tracking-wide"
          >
            <span>TEMA LAYAR</span>
            <span>{theme === 'lcd' ? '[LCD CLASSIC]' : '[MONO INVERTED]'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onBeep(1280);
              onToggleGrid();
            }}
            className="calc-key w-full min-h-[46px] px-3 flex items-center justify-between text-base tracking-wide"
          >
            <span>PIXEL GRID</span>
            <span>{showGrid ? '[ON]' : '[OFF]'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onBeep(1280);
              onToggle24h();
            }}
            className="calc-key w-full min-h-[46px] px-3 flex items-center justify-between text-base tracking-wide"
          >
            <span>FORMAT JAM</span>
            <span>{use24h ? '[24H]' : '[12H]'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!soundOn) onBeep(1400);
              onToggleSound();
            }}
            className="calc-key w-full min-h-[46px] px-3 flex items-center justify-between text-base tracking-wide"
          >
            <span>BEEP TOMBOL</span>
            <span>{soundOn ? '[ON]' : '[OFF]'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onBeep(1480);
              downloadStandaloneHtml();
            }}
            className="calc-key w-full min-h-[46px] px-3 flex items-center justify-between text-base tracking-wide"
          >
            <span>UNDUH FILE HTML</span>
            <span>[SINGLE]</span>
          </button>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                onBeep(960);
                onClose();
              }}
              className="calc-key-inv w-full min-h-[44px] text-lg tracking-wider"
            >
              [OK] TUTUP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
