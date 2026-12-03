// ─── Onganda Design System — Product Patterns ────────────────────────────────
// The surfaces every real product needs and the showcase did not have: a
// dialog, a table, a notice, an empty state, a loading state, tabs, and a
// progress bar.
//
// These exist because their absence was the biggest leak in the system. An
// agent building a product hits a modal on day one; with nothing here it
// invents one, and the invention is where Onganda stops looking like Onganda.
//
// Every pattern reads roles(isDark), keeps borderRadius 0, uses the pixel
// vocabulary (dither, weave, stepped marks) rather than generic chrome, and
// pairs colour with a second signal so meaning never rests on hue alone.

import React, { Children, isValidElement, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { roles, statusFor, StatusName, accentFor, inkAlpha } from './onganda-tokens';
import { PixelButton, PixelDot, PixelIconTile, PixelTag, DitherBar, WeaveOverlay, PixelCornerMarks, Px, ICON_SIZE, useDensity, useIsDark, PeerContext, type MotionConflicting } from './onganda-primitives';
import { MOTION, useMotionOK } from './onganda-motion';
import { IconUpload } from './onganda-icons';
import { TYPE, SPACE_SCALE, TEXTURE, RULE, DISPLAY } from './onganda-type';

// ─── PixelNotice — inline callout tied to the four status states ─────────────
// Usage: <PixelNotice status="caution" title="Pilot closes Friday">body</PixelNotice>
//
// The status hue appears on the left rule and the dot. The text runs at full
// contrast, so the notice still reads if the colour is not perceived.
export const PixelNotice = ({
  status = 'active',
  title,
  children,
  isDark: isDarkProp,
  onDismiss,
  className = '',
  ...rest
}: {
  status?: StatusName;
  title: string;
  children?: React.ReactNode;
  isDark?: boolean;
  onDismiss?: () => void;
  className?: string;
  // TypeScript does not type-check hyphenated JSX attributes, so `data-testid`
  // on a component compiles and is then silently dropped. Forwarding the rest
  // keeps test hooks and ARIA attributes working, as PixelPanel and
  // PixelChoice already do.
} & Omit<React.HTMLAttributes<HTMLElement>, 'title' | MotionConflicting>) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  const hue = statusFor(status, isDark);
  return (
    <motion.div
      {...rest}
      // Mount entrance, not a scroll-triggered one. A notice usually appears
      // in response to something the user just did; `whileInView` leaves it at
      // opacity 0 until it is scrolled past, which for an alert means never.
      {...MOTION.entrance}
      role={status === 'critical' ? 'alert' : 'status'}
      className={`relative overflow-hidden ${className}`}
      style={{ background: c.surface, borderLeft: `3px solid ${hue}`, border: `1px solid ${c.line}`, borderLeftWidth: 3, borderLeftColor: hue, padding: '16px 20px' }}
    >
      <div className="relative flex items-start gap-3">
        <PixelDot color={hue} size={8} ring={c.lineStrong} offset={5} live={status === 'active'} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold" style={{ color: c.text }}>{title}</p>
          {children && <div className="mt-1.5 text-sm leading-relaxed" style={{ color: c.textBody }}>{children}</div>}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="shrink-0"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: c.textMuted, padding: 2, lineHeight: 0 }}
          >
            <Px size={12} viewBox="0 0 12 12">
              <rect x="1" y="1" width="2" height="2" fill="currentColor" />
              <rect x="3" y="3" width="2" height="2" fill="currentColor" />
              <rect x="5" y="5" width="2" height="2" fill="currentColor" />
              <rect x="7" y="7" width="2" height="2" fill="currentColor" />
              <rect x="9" y="9" width="2" height="2" fill="currentColor" />
              <rect x="9" y="1" width="2" height="2" fill="currentColor" />
              <rect x="7" y="3" width="2" height="2" fill="currentColor" />
              <rect x="3" y="7" width="2" height="2" fill="currentColor" />
              <rect x="1" y="9" width="2" height="2" fill="currentColor" />
            </Px>
          </button>
        )}
      </div>
    </motion.div>
  );
};

// ─── PixelDialog — modal with focus trap, escape, and scrim ──────────────────
// Usage: <PixelDialog open={o} onClose={…} title="Delete dataset" footer={…}>
export const PixelDialog = ({
  open,
  onClose,
  title,
  eyebrow,
  children,
  footer,
  isDark: isDarkProp,
  width = 520
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  isDark?: boolean;
  width?: number;
}) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  const panel = useRef<HTMLDivElement>(null);
  const restoreTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreTo.current = document.activeElement as HTMLElement;
    const focusable = () =>
      Array.from(panel.current?.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
      ) ?? []);
    focusable()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      const [first, last] = [items[0], items[items.length - 1]];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      restoreTo.current?.focus();
    };
  }, [open, onClose]);

  const dialog = (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
            background: inkAlpha(0.62)
          }}
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative w-full overflow-hidden"
            style={{ maxWidth: width, background: c.surface, border: `1px solid ${c.lineStrong}` }}
          >
            <PixelCornerMarks hex={c.accentInk} size={10} />
            <div className="relative" style={{ padding: '28px 28px 0' }}>
              {eyebrow && (
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: c.textMuted }}>{eyebrow}</p>
              )}
              <h2 className="text-lg font-semibold tracking-tight" style={{ color: c.text }}>{title}</h2>
            </div>
            {children && (
              <div className="relative text-sm leading-relaxed" style={{ color: c.textBody, padding: '16px 28px 0' }}>{children}</div>
            )}
            {footer && (
              <div className="relative mt-7 flex flex-wrap justify-end gap-3" style={{ padding: '20px 28px', borderTop: `1px solid ${c.line}` }}>{footer}</div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
  // Rendered on document.body, not where it is declared. A dialog inside a
  // PixelPanel would otherwise be clipped to the card while the card enters or
  // lifts: a transform on an ancestor makes `position: fixed` relative to it,
  // and the panel's overflow-hidden then cuts it off. Context — dark mode,
  // density, MotionConfig — still flows through the portal.
  return typeof document === 'undefined' ? dialog : createPortal(dialog, document.body);
};

// ─── PixelTable — data list with the editorial rhythm, not generic chrome ────
export interface PixelColumn<Row> {
  key: string;
  header: string;
  /** right-align numeric columns and set tabular figures */
  numeric?: boolean;
  width?: string;
  render: (row: Row) => React.ReactNode;
}

export const PixelTable = <Row,>({
  columns,
  rows,
  caption,
  isDark: isDarkProp,
  rowKey,
  empty
}: {
  columns: PixelColumn<Row>[];
  rows: Row[];
  caption?: string;
  isDark?: boolean;
  rowKey: (row: Row, i: number) => string;
  empty?: React.ReactNode;
}) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  if (!rows.length && empty) return <>{empty}</>;
  return (
    <div
      className="w-full overflow-x-auto"
      // A table that scrolls needs to be reachable by keyboard and to say so.
      tabIndex={0}
      role="region"
      aria-label={caption ? `${caption} (scrolls horizontally)` : 'Data table, scrolls horizontally'}
      // `contain: inline-size` keeps the table's width out of its parent's
      // sizing. Without it a table in a grid column widens the column to its
      // own width, and the page scrolls sideways on a phone instead of the
      // table scrolling inside its frame.
      style={{ border: `1px solid ${c.line}`, background: c.surface, contain: 'inline-size' }}
    >
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        {caption && <caption className="px-4 pt-4 pb-2 text-left text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: c.textMuted }}>{caption}</caption>}
        <thead>
          <tr>
            {columns.map(col => (
              <th
                key={col.key}
                scope="col"
                style={{
                  textAlign: col.numeric ? 'right' : 'left',
                  width: col.width,
                  padding: '12px 16px',
                  borderBottom: `1px solid ${c.lineStrong}`,
                  color: c.textMuted,
                  fontSize: 10, fontWeight: 700,
                  letterSpacing: '0.16em', textTransform: 'uppercase',
                  whiteSpace: 'nowrap'
                }}
              >{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={rowKey(row, i)} style={{ borderBottom: `1px solid ${c.line}` }}>
              {columns.map(col => (
                <td
                  key={col.key}
                  style={{
                    textAlign: col.numeric ? 'right' : 'left',
                    padding: '12px 16px',
                    color: c.textBody,
                    fontVariantNumeric: col.numeric ? 'tabular-nums' : undefined,
                    // "2.1 GB" broken over two lines reads as two values.
                    whiteSpace: col.numeric ? 'nowrap' : undefined
                  }}
                >{col.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ─── PixelNav — a product's own navigation ──────────────────────────────────
// Every product hand-rolled its sidebar: anchors with inline styles, icons at
// whatever size was to hand, the active item marked differently each time.
// Vertical for a sidebar, horizontal for a phone's top row. The active item
// takes the surface and an accent-ink edge (left, or bottom when horizontal);
// icons sit on the grid at ICON_SIZE.control and take the accent when active.
// Usage:
//   <PixelNav label="Studio" items={[
//     { label: 'Create', icon: IconPlay, href: '#/create', active: true },
//     { label: 'Moments', icon: IconList, href: '#/moments' }]} />
export type PixelNavItem = {
  label: string;
  /** an Onganda icon component — it is sized and coloured for you */
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  /** a count or short status after the label */
  badge?: React.ReactNode;
};

/** One sibling product in the suite switcher. */
export type PixelNavProduct = {
  label: string;
  /** the product's own mark — sized to ICON_SIZE.control for you */
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  href: string;
  /** the product the user is inside right now */
  active?: boolean;
};

export const PixelNav = ({
  label,
  items,
  orientation = 'vertical',
  products,
  productsLabel = 'Products',
  isDark: isDarkProp,
  className = ''
}: {
  /** what this navigation is, for screen readers: "Studio", "Settings" */
  label: string;
  items: PixelNavItem[];
  orientation?: 'vertical' | 'horizontal';
  /** the suite's products; the active one takes the accent-ink edge */
  products?: PixelNavProduct[];
  /** the eyebrow over the switcher */
  productsLabel?: string;
  isDark?: boolean;
  className?: string;
}) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  const vertical = orientation === 'vertical';
  return (
    <nav aria-label={label} className={className}>
      {products && products.length > 0 && (
        <div className={vertical ? 'mb-3' : 'mb-0 mr-4 flex items-center gap-2'}>
          <ul
            aria-label={productsLabel}
            className="flex gap-1"
            style={{ listStyle: 'none', margin: 0, padding: 0 }}
          >
            {products.map(product => {
              const Icon = product.icon;
              return (
                <li key={product.label}>
                  <a
                    href={product.href}
                    aria-current={product.active ? 'page' : undefined}
                    data-onganda-press=""
                    className="onganda-focus flex items-center gap-2"
                    style={{
                      padding: '6px 10px',
                      textDecoration: 'none',
                      fontSize: TYPE.meta.size,
                      fontWeight: product.active ? TYPE.ui.weight : TYPE.meta.weight,
                      color: product.active ? c.text : c.textMuted,
                      background: product.active ? c.surface : 'transparent',
                      border: `1px solid ${product.active ? c.accentInk : c.line}`,
                      fontFamily: 'inherit',
                      whiteSpace: 'nowrap',
                      ['--onganda-focus' as string]: c.focusRing
                    } as React.CSSProperties}
                  >
                    {Icon && <Icon size={ICON_SIZE.control} color={product.active ? c.accentInk : c.textMuted} />}
                    <span>{product.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <ul
        className={vertical ? 'grid gap-1' : 'flex gap-1 overflow-x-auto'}
        style={{ listStyle: 'none', margin: 0, padding: 0, scrollbarWidth: 'none' }}
      >
        {items.map(item => {
          const Icon = item.icon;
          const edge = `3px solid ${item.active ? c.accentInk : 'transparent'}`;
          const style: React.CSSProperties = {
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            width: vertical ? '100%' : undefined,
            padding: vertical ? '10px 12px' : '10px 12px 8px',
            border: 0,
            borderLeft: vertical ? edge : 0,
            borderBottom: vertical ? 0 : edge,
            background: item.active ? c.surface : 'transparent',
            color: item.active ? c.text : c.textMuted,
            fontSize: TYPE.meta.size,
            fontWeight: item.active ? TYPE.ui.weight : TYPE.meta.weight,
            fontFamily: 'inherit',
            textAlign: 'left',
            textDecoration: 'none',
            whiteSpace: 'nowrap',
            cursor: 'pointer',
            transition: 'background 0.18s, color 0.18s, transform 0.1s',
            ['--onganda-focus' as string]: c.focusRing
          } as React.CSSProperties;
          const body = (
            <>
              {Icon && <Icon size={ICON_SIZE.control} color={item.active ? c.accentInk : c.textMuted} />}
              <span>{item.label}</span>
              {item.badge != null && <span style={{ marginLeft: 'auto', color: c.textMuted, fontVariantNumeric: 'tabular-nums' }}>{item.badge}</span>}
            </>
          );
          return (
            <li key={item.label}>
              {item.href
                ? <a href={item.href} onClick={item.onClick} aria-current={item.active ? 'page' : undefined} data-onganda-press="" data-onganda-slide={item.active ? undefined : ''} className="onganda-focus" style={style}>{body}</a>
                : <button type="button" onClick={item.onClick} aria-current={item.active ? 'page' : undefined} data-onganda-press="" data-onganda-slide={item.active ? undefined : ''} className="onganda-focus" style={style}>{body}</button>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

// ─── PixelMeter — a rating, not a state ─────────────────────────────────────
// Strength, confidence, fit: "how good", not "what is happening". The status
// colours mean process state — running, warning, failed, done — so reading a
// rating through them says a weak clip has *failed* or a strong one is
// *running*. The meter is n filled squares out of max in one hue, with the
// label beside it: the roadmap legend's pixel language, readable without
// colour.
// Usage: <PixelMeter value={3} label="Strong" />
export const PixelMeter = ({
  value,
  max = 3,
  label,
  hex,
  isDark: isDarkProp,
  className = '',
  ...rest
}: {
  value: number;
  max?: number;
  /** the rating in words — always shown; the squares repeat it */
  label: string;
  /** leave it unset. The fill is the accent ink on every card, because a
   *  rating is not identity: "Strong" must look the same on the ochre card and
   *  the plum one. Override only for a meter that stands alone. */
  hex?: string;
  isDark?: boolean;
  className?: string;
} & Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'>) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  const fill = hex ?? c.accentInk;
  const n = Math.max(0, Math.min(max, Math.round(value)));
  return (
    <span {...rest} className={`inline-flex items-center gap-2 ${className}`} style={{ fontSize: TYPE.meta.size, color: c.textBody, ...rest.style }}>
      <span role="img" aria-label={`${label}: ${n} of ${max}`} className="inline-flex gap-0.5">
        {Array.from({ length: max }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            style={{ width: 6, height: 6, background: i < n ? fill : 'transparent', border: `1px solid ${i < n ? fill : c.lineStrong}` }}
          />
        ))}
      </span>
      {label}
    </span>
  );
};

// ─── PixelStepLine — a sequence drawn in pixels ─────────────────────────────
// "How it works" and privacy flows need a numbered sequence, and every product
// drew its own: circles, gradients, an arrow glyph from an icon set. The step
// line is data-driven — `steps` and nothing else — with one accent per node
// (peers differ in kind, so each takes the next peer accent) and a staircase
// connector in the pixel language: vertical on a phone, horizontal from `md`
// up. The order is the meaning, so it is an `<ol>` and the ordinals repeat
// what the position already says.
//
// Usage:
//   <PixelStepLine label="How a check stays private" steps={[
//     { title: 'Your record', note: 'Never leaves the member.' },
//     { title: 'A token', note: 'Made with the custodian.' },
//   ]} />
export type PixelStep = {
  title: string;
  /** one sentence under the title */
  note?: string;
  /** an Onganda icon inside the node instead of the ordinal */
  icon?: React.ComponentType<{ size?: number; color?: string }>;
};

export const PixelStepLine = ({
  label,
  steps,
  isDark: isDarkProp,
  className = ''
}: {
  /** names the sequence for screen readers: "How a check stays private" */
  label: string;
  steps: PixelStep[];
  isDark?: boolean;
  className?: string;
}) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  return (
    <ol
      aria-label={label}
      className={`m-0 flex list-none flex-col gap-0 p-0 md:flex-row md:items-start ${className}`}
    >
      {steps.map((step, i) => {
        const accent = accentFor(i, isDark);
        const Icon = step.icon;
        const last = i === steps.length - 1;
        return (
          <li key={step.title} className="flex items-start gap-4 md:flex-1 md:flex-col md:gap-0">
            <div className="flex w-9 shrink-0 flex-col items-center self-stretch md:w-full md:flex-row md:items-center">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center"
                style={{
                  border: `2px solid ${accent}`,
                  boxShadow: `0 0 0 1px ${c.line}`,
                  background: c.surface,
                  color: c.accentInk,
                  fontSize: TYPE.ui.size,
                  fontWeight: TYPE.ui.weight,
                  fontVariantNumeric: 'tabular-nums'
                }}
              >
                {Icon ? <Icon size={ICON_SIZE.control} color={accent} /> : String(i + 1).padStart(2, '0')}
              </span>
              {!last && (
                <>
                  {/* vertical staircase: down, step right, down, step back */}
                  <svg aria-hidden="true" width="12" viewBox="0 0 12 24" preserveAspectRatio="none" className="mt-1 grow md:hidden">
                    <path d="M1 0v8h10v8H1v8" fill="none" stroke={accent} strokeWidth="2" />
                  </svg>
                  {/* horizontal staircase: right, dip, right, back up, right */}
                  <svg aria-hidden="true" viewBox="0 0 40 12" preserveAspectRatio="none" className="hidden h-3 grow md:block">
                    <path d="M0 6h8v6h24V6h8" fill="none" stroke={accent} strokeWidth="2" />
                  </svg>
                </>
              )}
            </div>
            <div className="pt-1 md:px-3 md:pt-3 md:text-center">
              <p className="m-0" style={{ fontSize: TYPE.meta.size, fontWeight: TYPE.ui.weight, color: c.text }}>{step.title}</p>
              {step.note && (
                <p className="m-0 mt-1" style={{ fontSize: TYPE.caption.size, lineHeight: TYPE.caption.lineHeight, color: c.textMuted }}>
                  {step.note}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

// ─── PixelDropZone — where a product takes files ────────────────────────────
// Every product that ingests media hand-rolled this, and every one reached for
// a dashed border and a weave that switched on while dragging — the two
// devices the system retired. The zone is a recessed well with a solid edge
// and corner marks. Dragging over it turns the edge accent ink and lifts the
// ground to the surface: a state you can see without any texture.
//
// Usage:
//   <PixelDropZone title="Drop the batch here" hint="mp4 · mov · up to 12 files"
//     accept="video/*" multiple onFiles={files => ingest(files)} />
export const PixelDropZone = ({
  title,
  hint,
  icon,
  accept,
  multiple = false,
  disabled = false,
  onFiles,
  isDark: isDarkProp,
  className = '',
  children,
  ...rest
}: {
  title: string;
  /** formats and limits, in one line */
  hint?: string;
  icon?: React.ReactNode;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
  isDark?: boolean;
  className?: string;
  /** more actions beside "Choose files" — "example batch" */
  children?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'onDrop'>) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = (list: FileList | null) => {
    const files = list ? Array.from(list) : [];
    if (files.length && !disabled) onFiles(multiple ? files : files.slice(0, 1));
  };
  return (
    <div
      {...rest}
      data-onganda-dropzone={over ? 'over' : 'idle'}
      data-onganda-enter=""
      className={`relative overflow-hidden text-center ${className}`}
      onDragOver={e => { if (disabled) return; e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={e => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
      style={{
        background: over ? c.surface : c.surfaceWell,
        border: `1px solid ${over ? c.accentInk : c.lineStrong}`,
        outline: over ? `1px solid ${c.accentInk}` : 'none',
        padding: '40px 24px',
        opacity: disabled ? 0.55 : 1,
        transition: 'background 0.18s, border-color 0.18s',
        ...rest.style
      }}
    >
      <PixelCornerMarks hex={over ? c.accentInk : c.lineStrong} size={7} />
      <div className="relative mx-auto flex max-w-sm flex-col items-center">
        {/* A pixel illustration by default. A drop zone that is only a label
            in a box is the plainest surface on a media product's main screen. */}
        <div className="mb-4" aria-hidden="true" data-onganda-bob="">
          {icon ?? (
            <PixelIconTile hex={c.accentInk}>
              <IconUpload size={ICON_SIZE.feature} color={c.accentInk} />
            </PixelIconTile>
          )}
        </div>
        <p style={{ fontSize: TYPE.ui.size, fontWeight: TYPE.ui.weight, color: c.text, margin: 0 }}>{title}</p>
        {hint && <p style={{ fontSize: TYPE.meta.size, color: c.textMuted, margin: '6px 0 0' }}>{hint}</p>}
        <input
          ref={input}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={e => { take(e.target.files); e.target.value = ''; }}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <PixelButton variant="ghost" isDark={isDark} disabled={disabled} onClick={() => input.current?.click()}>
            {multiple ? 'Choose files' : 'Choose a file'}
          </PixelButton>
          {children}
        </div>
      </div>
    </div>
  );
};

// ─── PixelEmptyState — the surface a product shows most often on day one ─────
export const PixelEmptyState = ({
  title,
  body,
  action,
  icon,
  isDark: isDarkProp,
  ...rest
}: {
  title: string;
  body?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  isDark?: boolean;
} & React.HTMLAttributes<HTMLDivElement>) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  // A solid edge with corner marks, not a dashed one. A dashed border reads
  // as provisional, and an empty state is a real surface: it is what a
  // product shows first. The recessed well already says "nothing here yet",
  // and PixelCornerMarks does the work the dashes were reaching for.
  return (
    <div data-onganda-enter="" {...rest} className="relative overflow-hidden text-center" style={{ background: c.surfaceWell, border: `1px solid ${c.line}`, padding: '56px 32px', ...rest.style }}>
      <PixelCornerMarks hex={c.accentInk} size={7} />
      <div className="relative mx-auto flex max-w-sm flex-col items-center">
        {icon && <div className="mb-5" aria-hidden="true">{icon}</div>}
        <p className="mt-5 text-base font-semibold" style={{ color: c.text }}>{title}</p>
        {body && <p className="mt-2 text-sm leading-relaxed" style={{ color: c.textMuted }}>{body}</p>}
        {action && <div className="mt-7">{action}</div>}
      </div>
    </div>
  );
};

// ─── PixelSkeleton — loading, as a dither sweep rather than a soft shimmer ───
export const PixelSkeleton = ({
  lines = 3,
  isDark: isDarkProp,
  className = '',
  ...rest
}: {
  lines?: number;
  isDark?: boolean;
  className?: string;
} & React.HTMLAttributes<HTMLDivElement>) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  const moving = useMotionOK();
  return (
    <div {...rest} className={className} role="status" aria-label="Loading" style={{ display: 'grid', gap: 10, ...rest.style }}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          aria-hidden="true"
          style={{
            position: 'relative',
            overflow: 'hidden',
            height: 10,
            width: i === lines - 1 ? '60%' : '100%',
            // A solid block, not a gradient shimmer and not the retired dither.
            background: c.lineStrong
          }}
        >
          {/* A travelling sweep, not a whole-row pulse. Fading the entire bar
              in and out is easy to read as a static block — it was reported as
              one — because nothing in it moves. A highlight crossing the bar
              says the work is progressing, not merely pending. */}
          {moving && (
            <motion.div
              animate={{ x: ['-40%', '140%'] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'linear', delay: i * 0.18 }}
              style={{
                position: 'absolute',
                inset: 0,
                width: '40%',
                background: c.surface,
                opacity: 0.7
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};

// ─── PixelTabs — segmented navigation on the ghost recipe ────────────────────
export const PixelTabs = <T extends string>({
  tabs,
  value,
  onChange,
  isDark: isDarkProp,
  label = 'Sections',
  scrollable = false,
  fill = false,
  className = '',
  ...rest
}: {
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
  isDark?: boolean;
  label?: string;
  /** one row that scrolls sideways instead of wrapping. A narrow surface with
   *  four tabs wrapped to two rows and read as a keypad; the only way to stop
   *  it was a descendant selector reaching into this component's internals,
   *  which is the hack the system exists to prevent. */
  scrollable?: boolean;
  /** the tabs share the row's width with 8px side padding, so a narrow panel
   *  fits four tabs before it has to scroll. */
  fill?: boolean;
  className?: string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  const d = useDensity();
  // A scrolling row with a hidden scrollbar gave no sign it continued: the
  // last tab was simply cut at the edge. While more tabs lie off the end, the
  // row fades out over its last 32px.
  const row = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = row.current;
    if (!scrollable || !el) return;
    const check = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    check();
    el.addEventListener('scroll', check, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(check);
    ro?.observe(el);
    return () => { el.removeEventListener('scroll', check); ro?.disconnect(); };
  }, [scrollable, tabs.length]);
  // A mask reads only alpha, so the colour here is not a colour decision.
  const fade = more ? 'linear-gradient(to right, #000 calc(100% - 32px), transparent)' : undefined;
  return (
    <div
      {...rest}
      ref={row}
      role="tablist"
      aria-label={label}
      className={`flex gap-2 ${scrollable ? 'flex-nowrap overflow-x-auto' : 'flex-wrap'} ${className}`}
      style={scrollable ? { scrollbarWidth: 'none', maskImage: fade, WebkitMaskImage: fade, ...rest.style } : rest.style}
    >
      {tabs.map(tab => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            data-onganda-press=""
            role="tab"
            type="button"
            className="onganda-focus"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            style={{
              ['--onganda-focus' as string]: c.focusRing,
              padding: fill ? `${d.tabPadding.split(' ')[0]} 8px` : d.tabPadding,
              flexGrow: fill ? 1 : undefined,
              borderRadius: 0,
              fontSize: TYPE.label.size,
              fontWeight: TYPE.label.weight,
              letterSpacing: '0.12em',
              // A tab label never breaks. Without this, a scrollable row
              // squeezed its tabs and wrapped "NEEDS / TRIM" inside the button
              // instead of scrolling.
              whiteSpace: 'nowrap',
              flexShrink: 0,
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'background 0.18s, border-color 0.18s, color 0.18s, transform 0.1s',
              background: active ? c.controlOn : 'transparent',
              border: `1px solid ${active ? c.controlOnBorder : c.fieldBorder}`,
              color: active ? c.controlOnFg : c.textMuted
            } as React.CSSProperties}
          >{tab.label}</button>
        );
      })}
    </div>
  );
};

// ─── PixelProgress — determinate bar with a dithered fill ────────────────────
export const PixelProgress = ({
  value,
  label,
  status = 'active',
  isDark: isDarkProp,
  ...rest
}: {
  /** 0–100 */
  value: number;
  label?: string;
  status?: StatusName;
  isDark?: boolean;
} & React.HTMLAttributes<HTMLDivElement>) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  const clamped = Math.max(0, Math.min(100, value));
  const hue = statusFor(status, isDark);
  return (
    <div {...rest}>
      {label && (
        <div className="mb-2 flex items-baseline justify-between gap-4">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: c.textMuted }}>{label}</span>
          <span className="text-[11px] font-bold" style={{ color: c.text, fontVariantNumeric: 'tabular-nums' }}>{clamped}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        style={{ height: 8, background: c.surfaceWell, border: `1px solid ${c.line}` }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          style={{
            height: '100%',
            // A solid fill. The stripes were the same dotted effect as the
            // rules, and were retired with them.
            backgroundColor: hue
          }}
        />
      </div>
    </div>
  );
};

// ─── PixelPeers — a set of peers, coloured and numbered for you ─────────────
// Usage: <PixelPeers>{items.map(it => <PixelPanel key={it.id} title={it.title} />)}</PixelPeers>
//
// The showcase gives every peer card the next accent and its ordinal by hand:
// accentFor(i) and tag="01" on each one, in 23 of its 27 panels. A product
// built from defaults did neither, so every card came out the same accent ink
// with no ordinal, and that monochrome page was the most common way a product
// stopped looking like Onganda. PixelPeers makes the showcase's version the
// default: each child is a peer, and a PixelPanel or SectionHeader inside it
// takes that peer's accent and ordinal unless it is given its own.
//
// It also lays the peers out — up to `columns` across, one column on a narrow
// screen, without Tailwind — and staggers their entrance.
export const PixelPeers = ({
  children,
  columns = 3,
  minWidth = 240,
  gap = SPACE_SCALE['4'],
  numbered = true,
  lift = false,
  offset = 0,
  isDark: isDarkProp,
  style,
  ...rest
}: {
  children: React.ReactNode;
  /** the most peers in a row; fewer fit on a narrow screen */
  columns?: number;
  /** below this width a peer drops to the next row */
  minWidth?: number;
  gap?: number;
  /** give each peer its ordinal tag, "01", "02"… — the showcase default */
  numbered?: boolean;
  /** peers step up onto a hard shadow on hover (depth="lift"): the editorial
   *  dial a landing page turns up. Product screens leave it off. */
  lift?: boolean;
  /** start the accent rotation further along, so a second set on the page
   *  does not repeat the first set's colours */
  offset?: number;
  isDark?: boolean;
} & React.HTMLAttributes<HTMLDivElement>) => {
  const isDark = useIsDark(isDarkProp);
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <div
      data-onganda-stagger=""
      {...rest}
      style={{
        display: 'grid',
        gap,
        // Up to `columns` across, never narrower than `minWidth`.
        gridTemplateColumns: `repeat(auto-fill, minmax(max(min(100%, ${minWidth}px), calc((100% - ${(columns - 1) * gap}px) / ${columns})), 1fr))`,
        // In a taller grid cell the rows stay their own height.
        alignContent: 'start',
        ...style
      }}
    >
      {items.map((child, i) => (
        <PeerContext.Provider key={child.key ?? i} value={{
          index: i,
          accent: accentFor(i + offset, isDark),
          ordinal: numbered ? String(i + 1).padStart(2, '0') : undefined,
          lift
        }}>
          {child}
        </PeerContext.Provider>
      ))}
    </div>
  );
};

// ─── PixelPanel — the compact surface container ──────────────────────────────
// Measured against the landing page, every extension panel sat at the floor on
// all six composition measures: one weave, three marks, one eyebrow label, no
// inverse band. A solid black button in a flat textureless box reads as a heavy
// blob, which is why the panels looked "too black" while actually carrying less
// black than the landing page (3% against 12%).
//
// This is the compact peer of SectionHeader + a card: eyebrow, title, dither
// rule, weave and corner marks in one place, so a panel cannot be built
// without them.
// ─── PixelPanel — the card, exactly as the public site builds it ─────────────
// Usage: <PixelPanel eyebrow="Privacy" title="What appears in History">…</PixelPanel>
//
// This is a transcript of the feature card in the public site's "Why Onganda"
// grid, which is the brand's general-purpose card: a light surface, a hairline
// border, four pixel corner marks in the card's accent, a header row, an 18px
// semibold title, and 14px body.
//
// Note what it does NOT do. The site never stacks its marks: the feature card
// has corner marks and no spine; the system card has a 3px spine and no
// corner marks. An earlier version
// of this component did all three at once, and cards built from it read as
// busy and over-ruled next to the site they were supposed to match. Pass
// `spine` to get the system-card recipe instead — you get one or the other,
// never both.
//
// Padding follows density: 24 on a page, 16 in a side panel. The type does
// not change (see DENSITY in onganda-type.ts).
export const PixelPanel = ({
  eyebrow,
  title,
  note,
  accent,
  spine = false,
  rule,
  texture,
  emphasis = 'feature',
  icon,
  tag: tagProp,
  aside,
  depth: depthProp,
  tone = 'surface',
  selected,
  level = 2,
  children,
  footer,
  isDark: isDarkProp,
  className = '',
  ...rest
}: {
  eyebrow?: string;
  title?: React.ReactNode;
  /** a quiet subtitle under the title */
  note?: React.ReactNode;
  /** the card's identifying colour; defaults to the accent ink */
  accent?: string;
  /** the system-card recipe: a 3px left spine instead of corner marks. Use it when the card stands for a thing that
   *  has its own colour — a system, a feature area — not for chrome. */
  spine?: boolean;
  /** a closing hairline at the card's foot, in the accent. Off by default,
   *  with or without `spine` — most cards need none. */
  rule?: boolean;
  /** texture on this card. Default `none`: cards are flat, like the site's
   *  feature cards. Pass `surface` only for a single identity grid on a plain
   *  ground (the five-system cards), never on every card of a screen. */
  texture?: 'surface' | 'none' | 'inverse';
  /** how loudly the card speaks. `feature` is the decorated card — corner
   *  marks, weave — and a screen carries one or two of them. `quiet` is
   *  surface and hairline only, for working chrome: inspectors, transcripts,
   *  export bars, anything a user works IN rather than reads.
   *
   *  Every card at feature weight is the most common way a product ends up
   *  looking like a cheap copy of the showcase: the decoration is right, and
   *  spread evenly it reads as noise. The showcase's own Product Patterns sit
   *  on ONE stage for that reason. */
  emphasis?: 'feature' | 'quiet';
  /** a pixel icon, shown in a PixelIconTile in the card's accent — the way
   *  the site's system cards open. Pass an icon at ICON_SIZE.feature. */
  icon?: React.ReactNode;
  /** an ordinal or identity tag in the accent, top right: "01", "LIVE" */
  tag?: string;
  /** on the title's line, right-aligned: a status with its label, a count,
   *  a small action. Keeps the title a heading and the row aligned. */
  aside?: React.ReactNode;
  /** how the card sits. `flat` (default) is the site's card. `raised` rests
   *  on a hard 8px pixel shadow; `lift` is flat until hovered, then steps up
   *  and left 2px onto a 4px shadow. Zero blur either way. One of the
   *  creative dials — see "Creative latitude" in SKILL.md. */
  depth?: 'flat' | 'raised' | 'lift';
  /** `tint` washes the card in its own accent (8%) — for one featured card
   *  or a highlighted peer, not for every card. */
  tone?: 'surface' | 'tint';
  /** the chosen one of a set of peers: a 2px edge in the card's accent and
   *  `aria-pressed`. Not texture, not a fill — the edge is the state. With
   *  `onClick` the card is a button: focusable, Enter and Space activate it. */
  selected?: boolean;
  /** the title's heading level: 3 when the card sits under a section's h2 */
  level?: 2 | 3;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  isDark?: boolean;
  className?: string;
  // TypeScript does not type-check hyphenated JSX attributes, so `data-testid`
  // on a component compiles and is then silently dropped. Forwarding the rest
  // keeps test hooks and ARIA attributes working.
} & Omit<React.HTMLAttributes<HTMLElement>, 'title'>) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  const d = useDensity();
  // Inside a PixelPeers, a panel takes its peer's accent, ordinal and lift
  // unless it is given its own. Quiet panels are chrome and stay neutral.
  const peer = useContext(PeerContext);
  const quiet = emphasis === 'quiet';
  const hue = accent ?? (quiet ? undefined : peer?.accent) ?? c.accentInk;
  const edge = selected ? hue : c.line;
  const tag = tagProp ?? (quiet ? undefined : peer?.ordinal);
  const depth = depthProp ?? (peer?.lift && !quiet ? 'lift' : 'flat');
  // The foot rule is opt-in. It used to follow the spine by default, which
  // put a rule at the foot of every identity card.
  const showRule = rule ?? false;
  // No weave unless asked, in either emphasis. The site's feature card — the
  // one this component transcribes — is flat: surface, hairline, corner
  // marks. Texture lives on grounds and inverse panels. Defaulting feature
  // cards to the weave put it on every card a product built, because every
  // card a product builds is a PixelPanel.
  const weave = TEXTURE[texture ?? 'none'];
  const pad = d.stackGap > 12 ? 24 : 16;
  const Heading = level === 3 ? 'h3' : 'h2';
  return (
    <section
      data-onganda-panel={emphasis === 'quiet' ? 'quiet' : spine ? 'spine' : 'corners'}
      // Motion from the defaults: every panel enters, a clickable one lifts.
      // CSS in style.css, off under reduced motion.
      data-onganda-enter=""
      data-onganda-lift={rest.onClick && depth === 'flat' ? '' : undefined}
      data-onganda-depth={depth === 'flat' ? undefined : depth}
      data-onganda-selected={selected ? '' : undefined}
      {...rest}
      {...(rest.onClick ? {
        role: 'button',
        tabIndex: 0,
        'aria-pressed': selected === undefined ? undefined : selected,
        // After the spread, and calling the caller's own handler first, so a
        // product's onKeyDown adds to this rather than silently replacing it.
        onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
          rest.onKeyDown?.(e);
          if (e.defaultPrevented || e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (e.currentTarget as HTMLElement).click(); }
        }
      } : {})}
      // A column, so a card stretched to its row's height hands it to the content.
      className={`relative flex flex-col overflow-hidden ${className}`}
      style={{
        // A tint is the accent laid over the surface: text keeps its contrast
        // because the wash is 8% and the surface underneath is unchanged.
        background: tone === 'tint' && /^#[0-9a-f]{6}$/i.test(hue)
          ? `linear-gradient(${hue}14, ${hue}14), ${c.surface}`
          : c.surface,
        // Longhands, not `border` plus `borderLeft`: when a theme switch changed
        // the shorthand, React rewrote it and the spine was lost.
        borderStyle: 'solid',
        borderWidth: spine ? '1px 1px 1px 3px' : '1px',
        borderColor: spine ? `${edge} ${edge} ${edge} ${hue}` : edge,
        // The selected edge is a 1px outline inside the border: the card does
        // not shift when chosen, and a raised card keeps its plate shadow.
        outline: selected ? `1px solid ${hue}` : undefined,
        outlineOffset: selected ? -2 : undefined
      }}
    >
      {/* onganda-allow: texture-as-state — the caller's `texture` prop, not a UI state */}
      {weave > 0 && <WeaveOverlay isDark={isDark} opacity={weave} />}
      {!spine && !quiet && <PixelCornerMarks hex={hue} size={7} />}
      <div className="relative flex-1" style={{ padding: pad }}>
        {/* With an icon, the card opens like a system card: the tile on the
            left, the ordinal on the right. Without one, the ordinal shares the
            eyebrow's line rather than taking a row of its own. */}
        {icon && (
          <div className="flex items-start justify-between gap-4" style={{ marginBottom: SPACE_SCALE['5'] }}>
            <PixelIconTile hex={hue}>{icon}</PixelIconTile>
            {tag && <span className="shrink-0"><PixelTag hex={hue} label={tag} isDark={isDark} /></span>}
          </div>
        )}
        {(eyebrow || (tag && !icon)) && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {/* On a narrow card the tag wraps below a long eyebrow rather than overflowing the edge. */}
            {eyebrow ? (
              <p
                className="uppercase"
                style={{
                  fontSize: TYPE.eyebrow.size,
                  fontWeight: TYPE.eyebrow.weight,
                  letterSpacing: TYPE.eyebrow.tracking,
                  lineHeight: TYPE.eyebrow.lineHeight,
                  color: c.textMuted,
                  margin: 0
                }}
              >
                {eyebrow}
              </p>
            ) : <span />}
            {/* The tag never shrinks into the card's edge when the eyebrow wraps. */}
            {tag && !icon && <span className="shrink-0"><PixelTag hex={hue} label={tag} isDark={isDark} /></span>}
          </div>
        )}
        {title && !aside && (
          <Heading
            style={{
              fontSize: TYPE.title.size,
              fontWeight: TYPE.title.weight,
              lineHeight: TYPE.title.lineHeight,
              color: c.text,
              // The site's rhythm: a full step of air under the label, not a
              // hairline gap. This is most of what makes its cards breathe.
              margin: eyebrow ? `${SPACE_SCALE['4']}px 0 0` : 0
            }}
          >
            {title}
          </Heading>
        )}
        {title && aside && (
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            {/* The title keeps at least 12rem; on a narrow card the aside drops
                below it instead of squeezing it to two words a line. */}
            <Heading
              style={{
                flex: '1 1 12rem',
                fontSize: TYPE.title.size,
                fontWeight: TYPE.title.weight,
                lineHeight: TYPE.title.lineHeight,
                color: c.text,
                // The site's rhythm: a full step of air under the label, not a
                // hairline gap. This is most of what makes its cards breathe.
                margin: eyebrow ? `${SPACE_SCALE['4']}px 0 0` : 0
              }}
            >
              {title}
            </Heading>
            <div className="shrink-0" style={{ marginTop: eyebrow ? SPACE_SCALE['4'] : 0 }}>{aside}</div>
          </div>
        )}
        {note && (
          <p
            style={{
              fontSize: TYPE.body.size,
              lineHeight: TYPE.body.lineHeight,
              color: c.textMuted,
              margin: `${SPACE_SCALE['3']}px 0 0`
            }}
          >
            {note}
          </p>
        )}
        {(eyebrow || title || note) && children && (
          <div style={{ height: SPACE_SCALE['5'] }} />
        )}
        {children}
      </div>
      {showRule && (
        <DitherBar
          color={hue}
          segments={RULE.edge.segments}
          height={RULE.edge.height}
          opacity={RULE.edge.opacity}
          className="absolute bottom-0 left-0 right-0"
        />
      )}
      {footer && (
        <div
          className="relative"
          style={{
            padding: `${SPACE_SCALE['3']}px ${pad}px`,
            borderTop: `1px solid ${c.line}`,
            background: c.surfaceWell
          }}
        >
          {footer}
        </div>
      )}
    </section>
  );
};

// ─── PixelInversePanel — the black card ──────────────────────────────────────
// Usage: <PixelInversePanel tag="Why Onganda" headline="…">body</PixelInversePanel>
//
// The site's one loud move. Everything else is quiet so that flipping to char
// black reads as emphasis; use it once per view at most. Transcribed from the
// "Why Onganda" panel: an accent tag, a 48px headline and dark-muted body.
export const PixelInversePanel = ({
  tag,
  headline,
  headlineSize = 'display',
  children,
  accent,
  className = '',
  ...rest
}: {
  tag?: React.ReactNode;
  headline?: React.ReactNode;
  /** `display` (48px, the site's panel) or `hero` — the fluid hero scale, for
   *  an inverse band that opens a page. */
  headlineSize?: 'display' | 'hero';
  children?: React.ReactNode;
  accent?: string;
  className?: string;
} & React.HTMLAttributes<HTMLElement>) => {
  const c = roles(true);
  const rule = accent ?? c.accentInk;
  return (
    <section
      data-onganda-enter=""
      {...rest}
      className={`relative overflow-hidden ${className}`}
      style={{ background: roles(false).inverse, color: c.text, padding: SPACE_SCALE['8'] }}
    >
      <WeaveOverlay isDark opacity={TEXTURE.inverse} />
      <div className="relative">
        {/* The site's inverse panel opens with its tag as a full-width band. */}
        {tag && <div className="flex flex-col">{tag}</div>}
        {headline && (
          <h2
            style={{
              fontSize: headlineSize === 'hero' ? DISPLAY.hero.css : TYPE.display.size,
              fontWeight: TYPE.display.weight,
              lineHeight: TYPE.display.lineHeight,
              color: roles(false).textOnInverse,
              margin: `${SPACE_SCALE['10']}px 0 0`
            }}
          >
            {headline}
          </h2>
        )}
        {children && (
          <div
            style={{
              fontSize: TYPE.body.size,
              lineHeight: TYPE.body.lineHeight,
              color: c.textMuted,
              marginTop: SPACE_SCALE['8']
            }}
          >
            {children}
          </div>
        )}
      </div>
    </section>
  );
};

export const PixelChoice = ({
  label,
  selected,
  onSelect,
  disabled = false,
  state,
  isDark: isDarkProp,
  name,
  tabIndex,
  showIndicator = true,
  ...rest
}: {
  label: React.ReactNode;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  /** after grading: marks the option as the right or the chosen-wrong one */
  state?: 'correct' | 'incorrect';
  isDark?: boolean;
  name?: string;
  /** Hide the built-in square when the product supplies its own option mark. */
  showIndicator?: boolean;
  /** override the roving tab stop; the list normally handles this */
  tabIndex?: number;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect' | 'name' | 'disabled' | 'tabIndex' | 'style' | 'className' | 'children'>) => {
  const isDark = useIsDark(isDarkProp);
  const c = roles(isDark);
  const d = useDensity();
  const edge = state === 'correct' ? statusFor('settled', isDark)
    : state === 'incorrect' ? statusFor('critical', isDark)
    : selected ? c.controlOnBorder : c.fieldBorder;
  return (
    <button
      {...rest}
      type="button"
      role="radio"
      name={name}
      aria-checked={selected}
      // One tab stop for the whole group; arrows move within it.
      tabIndex={tabIndex ?? (selected ? 0 : -1)}
      disabled={disabled}
      onClick={onSelect}
      data-onganda-press={disabled ? undefined : ''}
      className="onganda-focus relative w-full overflow-hidden text-left"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: d.labelGap,
        padding: d.fieldPadding,
        background: selected ? `${c.controlOn}14` : c.fieldBg,
        border: `1px solid ${edge}`,
        borderRadius: 0,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled && !selected ? 0.55 : 1,
        color: c.textBody,
        fontSize: d.fieldFont,
        lineHeight: 1.45,
        transition: 'background 0.18s, border-color 0.18s, transform 0.1s',
        ['--onganda-focus' as string]: c.focusRing
      } as React.CSSProperties}
    >
      {showIndicator && <span
        aria-hidden="true"
        className="relative shrink-0"
        style={{ width: d.controlBox - 4, height: d.controlBox - 4, border: `1px solid ${edge}`, background: selected ? c.controlOn : 'transparent' }}
      />}
      <span className="relative min-w-0">{label}</span>
    </button>
  );
};

/** The radiogroup wrapper.
 *
 *  It owns the keyboard contract so no product has to rebuild it: a single tab
 *  stop into the group, then Arrow keys move and select, Home and End jump to
 *  the ends. That is what `role="radiogroup"` promises, and re-deriving it per
 *  product is how it ends up missing.
 */
export const PixelChoiceList = ({
  label,
  children,
  isDark: isDarkProp,
  layout = 'rows'
}: {
  label: string;
  children: React.ReactNode;
  isDark?: boolean;
  /** `grid` packs short options two-up; long text always wants rows */
  layout?: 'rows' | 'grid';
}) => {
  const isDark = useIsDark(isDarkProp);
  const d = useDensity();
  const group = useRef<HTMLDivElement>(null);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(e.key)) return;
    const radios = Array.from(group.current?.querySelectorAll<HTMLElement>('[role="radio"]:not([disabled])') ?? []);
    if (!radios.length) return;
    e.preventDefault();
    const here = radios.indexOf(document.activeElement as HTMLElement);
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const next =
      e.key === 'Home' ? 0 :
      e.key === 'End' ? radios.length - 1 :
      here === -1 ? 0 : (here + step + radios.length) % radios.length;
    radios[next].focus();
    // Arrow keys select in a radiogroup; Home and End only move.
    if (e.key !== 'Home' && e.key !== 'End') radios[next].click();
  };

  return (
    <div
      ref={group}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      style={{
        display: 'grid',
        gap: d.labelGap,
        gridTemplateColumns: layout === 'grid' ? 'repeat(auto-fit, minmax(150px, 1fr))' : '1fr'
      }}
    >
      {children}
    </div>
  );
};

// ─── PixelActions — the button row ───────────────────────────────────────────
// Buttons were being stacked flush at unequal widths, which is most of why the
// panels looked unfinished. One row, one gap, one alignment.
export const PixelActions = ({
  children,
  align = 'start',
  stack = false,
  share = false,
  ...rest
}: {
  children: React.ReactNode;
  align?: 'start' | 'end' | 'between';
  /** full-width stacked buttons, for very narrow surfaces */
  stack?: boolean;
  /** the row's buttons divide its width evenly. Products were reinventing
   *  this as a local `.btn-row` because there was no way to ask for it. */
  share?: boolean;
} & React.HTMLAttributes<HTMLDivElement>) => {
  const d = useDensity();
  return (
    <div
      {...rest}
      style={{
        display: 'flex',
        flexDirection: stack ? 'column' : 'row',
        flexWrap: stack || share ? 'nowrap' : 'wrap',
        alignItems: stack ? 'stretch' : 'center',
        justifyContent: align === 'end' ? 'flex-end' : align === 'between' ? 'space-between' : 'flex-start',
        gap: d.labelGap,
        marginTop: d.stackGap,
        ...(share ? { display: 'grid', gridTemplateColumns: `repeat(${React.Children.count(children)}, minmax(0, 1fr))` } : null),
        ...rest.style
      }}
    >
      {children}
    </div>
  );
};
