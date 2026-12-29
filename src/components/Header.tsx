import { Lock } from 'lucide-react';

interface HeaderProps {
  onOpenAdmin: () => void;
}

export function Header({ onOpenAdmin }: HeaderProps) {
  return (
    <header className="bg-canvas border-b border-line">
      <div className="w-full bg-[#120d09]">
        <img
          src="/assets/aistudio/IMG_0396_899c57f5.jpeg"
          alt="And Then (&THEN) — Lanna-Burmese Casual Dining & Alternative Wines"
          className="block w-full max-w-7xl mx-auto h-auto max-h-[440px] object-contain"
        />
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 sm:py-5">
        <div className="flex items-start justify-between gap-4">
          <a
            href="#top"
            className="inline-block font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-ink leading-tight"
          >
            And Then (&amp;THEN)
          </a>
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Staff inventory access"
            title="Staff"
            className="p-1.5 -mr-1.5 -mt-0.5 text-ink-subtle/40 hover:text-ink-muted transition-colors rounded-sm cursor-pointer shrink-0"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-1.5 space-y-0.5 text-xs text-ink-muted leading-relaxed">
          <p className="tabular-nums">5pm - 12am · Open daily</p>
          <p>71, Ratchawong Rd, Chang Moi Sub-district, Muang, Chiang Mai 50300</p>
          <p>
            <a
              href="tel:0645280998"
              className="tabular-nums hover:text-burgundy transition-colors"
            >
              0645280998
            </a>
          </p>
        </div>
      </div>
    </header>
  );
}
