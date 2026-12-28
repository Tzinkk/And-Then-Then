export function Header() {
  return (
    <header className="bg-canvas border-b border-line">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 sm:py-5">
        <a
          href="#top"
          className="inline-block font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-ink leading-tight"
        >
          And Then &amp;Then
        </a>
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
