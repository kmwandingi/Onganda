// The "signals" section of /showcase
// Generated from the live showcase. Event handlers and state are stubbed:
// wire them to your own data. Requires @onganda/design-system/style.css.
import { StatCard, accentFor } from '@onganda/design-system';

export function SignalsSection() {
  return (
    <section id="signals" className="w-full border-y border-(--onganda-line) bg-(--onganda-surface)">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-(--onganda-line)">
          <StatCard stat={{ value: "5", label: "Active Systems", sub: "in architecture", hex: accentFor(0) }} />
          <StatCard stat={{ value: "4", label: "Live Products", sub: "deployed & running", hex: accentFor(1) }} />
          <StatCard stat={{ value: "3", label: "Service Domains", sub: "finance, civic & media", hex: accentFor(2) }} />
          <StatCard stat={{ value: "1", label: "Applied AI Lab", sub: "Windhoek, Namibia", hex: accentFor(3) }} />
        </div>
      </div>
    </section>
  );
}
