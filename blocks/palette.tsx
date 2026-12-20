// The "Millet, clay, bark, smoke, ochre." section of /showcase
// Generated from the live showcase. Event handlers and state are stubbed:
// wire them to your own data. Requires @onganda/design-system/style.css.
import { PixelTabs, SectionHeader, SwatchChip, accentFor, roles, useDark } from '@onganda/design-system';

export function MilletClayBarkSmokeOchreSection() {
  const { isDark } = useDark();
  const c = roles(isDark);
  return (
    <section id="palette" className="max-w-7xl mx-auto px-6 pb-24 md:px-12">
      <SectionHeader
        label="Material Palette"
        headline="Millet, clay, bark, smoke, ochre."
        accent={accentFor(0)}
        actions={<PixelTabs
          label="Palette"
          value="onganda"
          tabs={[{ value: "onganda", label: "Onganda" }, { value: "coast", label: "Coast" }, { value: "etosha", label: "Etosha" }, { value: "olupale", label: "Olupale" }, { value: "oshipale", label: "Oshipale" }, { value: "investment", label: "Investment" }]}
          onChange={() => {}}
        />}
      />
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
        <SwatchChip swatch={{ name: "Millet Clay", hex: c.canvas, desc: "Base background", light: true }} />
        <SwatchChip swatch={{ name: "Dust Light", hex: c.surface, desc: "Lifted surface", light: true }} />
        <SwatchChip swatch={{ name: "Mahangu Gold", hex: accentFor(2), desc: "Secondary highlight", light: true }} />
        <SwatchChip swatch={{ name: "Ochre Orange", hex: accentFor(0), desc: "Warm accent", light: false }} />
        <SwatchChip swatch={{ name: "Fired Red", hex: c.dangerBorder, desc: "Primary highlight", light: false }} />
        <SwatchChip swatch={{ name: "Bark Rust", hex: accentFor(1), desc: "Support accent", light: false }} />
        <SwatchChip swatch={{ name: "Mopane Brown", hex: accentFor(3), desc: "Support neutral", light: false }} />
        <SwatchChip swatch={{ name: "Char Black", hex: c.inverse, desc: "Warm dark", light: false }} />
        <SwatchChip swatch={{ name: "Dye Plum", hex: accentFor(4), desc: "Rare accent", light: false }} />
      </div>
      <h3 className="mt-12 mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-(--onganda-text-muted)">
        Dye · identity, tags and tints, never an action
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        <SwatchChip swatch={{ name: "Dye 1", hex: "#CFB3C8", desc: "#CFB3C8", light: false }} />
        <SwatchChip swatch={{ name: "Dye 2", hex: "#B57FA0", desc: "#B57FA0", light: false }} />
        <SwatchChip swatch={{ name: "Dye 3", hex: "#9E3F62", desc: "#9E3F62", light: false }} />
        <SwatchChip swatch={{ name: "Dye 4", hex: accentFor(4), desc: c.accentHoverBg, light: false }} />
        <SwatchChip swatch={{ name: "Dye 5", hex: "#66568A", desc: "#66568A", light: false }} />
        <SwatchChip swatch={{ name: "Dye 6", hex: "#7A2E3F", desc: "#7A2E3F", light: false }} />
      </div>
      <h3 className="mt-10 mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-(--onganda-text-muted)">
        Smoke · nine greys
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
        <SwatchChip swatch={{ name: "Stone 1", hex: "#F1EDE4", desc: "#F1EDE4", light: true }} />
        <SwatchChip swatch={{ name: "Stone 2", hex: "#E0D9CC", desc: "#E0D9CC", light: true }} />
        <SwatchChip swatch={{ name: "Stone 3", hex: "#C9C0B0", desc: "#C9C0B0", light: true }} />
        <SwatchChip swatch={{ name: "Stone 4", hex: "#ADA493", desc: "#ADA493", light: true }} />
        <SwatchChip swatch={{ name: "Stone 5", hex: "#8F8676", desc: "#8F8676", light: false }} />
        <SwatchChip swatch={{ name: "Stone 6", hex: "#6B6357", desc: "#6B6357", light: false }} />
        <SwatchChip swatch={{ name: "Stone 7", hex: "#4C463E", desc: "#4C463E", light: false }} />
        <SwatchChip swatch={{ name: "Stone 8", hex: "#332E28", desc: "#332E28", light: false }} />
        <SwatchChip swatch={{ name: "Stone 9", hex: "#1F1B17", desc: "#1F1B17", light: false }} />
      </div>
    </section>
  );
}
