# Directions

Onganda is one design system for many products. If every product uses it the
same way, they all look alike. This file stops that. Every page keeps one
grammar, takes one direction from the job it does, and makes one move of its
own.

The canvas that shows all of this is the "Brand and directions" page of the
Onganda showcase design.

## Three layers

| Layer | Who decides | What it covers |
|---|---|---|
| **Fixed: the grammar** | The system | Inter for reading, Space Grotesk for display. Pixel icons from the bank. Square corners, hard offset shadows. Ochre fill is the one action. Tab labels and annotations. Text at 4.5:1 or better. |
| **Chosen: the direction** | The job of the page | Ground and dye pair, hero form, card family, type move, motion and scroll, voice. One direction per page. |
| **Free: your move** | The person or agent building it | One element no other Onganda page has: a crop, a scale, a layout, a data treatment as the hero, the bird where nobody expects it. It must still pass every check. Name it in the handoff. |

A product can use two directions in two places, such as a public site and the
app behind it, but never two on one page.

## Choose by job

| You are building | Direction |
|---|---|
| Research report, data catalogue, annual report, archive, documentation | The ledger |
| Developer docs, training pipeline, changelog, command-line tool | The line |
| AI assistant or coach, agent product, onboarding, learning tool | The companion |
| Dashboard, review queue, admin tool, operational map | The workbench |
| Sector product site, campaign or launch, event page | The gathering |

## The five directions

### The ledger · Okaanda · read and keep

- **Ground:** millet clay. Stone greys carry the structure. A lilac wash marks the one row that matters.
- **Hero:** a title and an index. The table of contents, with counts, is the hero. No image.
- **Cards:** ledger rows on hairlines, no boxes. Each row ends in a number.
- **Type:** Space Grotesk headline, large tabular numbers. Long reading in the editor serif.
- **Motion:** none on load. Rows settle in 120 ms when a filter changes.
- **Scroll:** plain document scroll. The index sticks to the left edge.
- **Voice:** inventory. Counts, dates, plain nouns. Say what is there and who may use it.
- **Signature:** the counted index. **Leave out:** hero images, gradients, three-card grids.

### The line · Oshini · operate, step by step

- **Ground:** a dark ground (char, or dusk violet) with clay ink. Gold is the accent ink. Ochre stays the one action.
- **Hero:** input, command, output. Raw material on the left, the result on the right.
- **Cards:** numbered step cards on one line. The numbers are a real sequence.
- **Type:** Space Grotesk headline. Monospace for commands, paths and versions only.
- **Motion:** mechanical ticks. Segments fill one at a time, 90 ms each. Never a smooth sweep.
- **Scroll:** the step line pins while its steps advance. Falls back to a plain list.
- **Voice:** imperative and second person. Lead with the verb. Name the file.
- **Signature:** the input-to-output strip. **Leave out:** illustrations, testimonials, claims without a command.

### The companion · Ombiga · hold and guide

- **Ground:** millet clay with colour-field blocks: lilac dust, dusk violet, gold.
- **Hero:** one character, one question. The coach bird and the first thing it asks. The input sits in the hero.
- **Cards:** colour fields in a mosaic. One large numeral per field, one line under it.
- **Type:** numerals at 72 px and up against 14 px body. Questions in Space Grotesk.
- **Motion:** a level rises as the learner progresses. The bird changes mood in four steps.
- **Scroll:** short. The conversation is the page.
- **Voice:** second person, warm, one question at a time. Never answer for the learner.
- **Signature:** the bird on its rung. **Leave out:** feature grids, chat bubbles, people avatars.

### The workbench · Etiti · operate at density

- **Ground:** stone 50 paper. Chrome in stone greys. The chart series carry data. Ochre only on actions.
- **Hero:** none. The first screen is the working view, with real numbers in it.
- **Cards:** flat panels on hairlines. Peers share one height. Every chart carries one annotation.
- **Type:** Inter at 12 to 14 px. Space Grotesk only for the view title and key numbers.
- **Motion:** immediate. State changes in 80 ms, no entrances.
- **Scroll:** panels scroll inside a fixed frame. The page does not.
- **Voice:** labels, not sentences. Buttons say the verb and the count.
- **Signature:** the chart that states its finding. **Leave out:** heroes, illustrations, marketing copy.

### The gathering · Oshitoo · persuade with a story

- **Ground:** full-bleed rose and plum bands, clay pages between them.
- **Hero:** a person, a place and a result in one sentence. A place name set huge and cropped by the edge.
- **Cards:** device frames and story cards: a quote, a place, a number.
- **Type:** Space Grotesk at 140 px and up, tight, allowed to bleed off the page.
- **Motion:** one scroll-triggered reveal per chapter. Text rises 12 px and stops.
- **Scroll:** chapters. Each one opens with a tab label. Four at most.
- **Voice:** a story. Who, where, what changed. Numbers a reader can picture.
- **Signature:** the cropped place name. **Leave out:** stock photos, three-benefit grids, the words "AI-powered".

All motion sits behind `prefers-reduced-motion`.

## Colour per direction

Each direction leads with its own pair. The lead takes the largest area after
the ground, the support takes the second, and a wash grounds a highlight.
Ochre stays the action everywhere.

| Direction | Lead | Support | Wash |
|---|---|---|---|
| The ledger | ochre | bark rust | lilac dust |
| The line | char or dusk violet | wine | gold |
| The companion | dusk violet | lilac dust | gold |
| The workbench | stone | dusk violet | stone 50 |
| The gathering | marula rose | dye plum | lilac dust |

A page uses one palette: a family of colours that fit together, each with a
job. Neutrals cover most of the page, one lead colour takes the hero and the
close, one or two quieter relatives of the lead support cards and washes, and
ochre marks the action. One palette is not one colour, and it is never every
dye in the system at once. Range comes from the next page choosing a different
family.
A view carries three dyes at most. A fourth colour goes to stone.

The design canvas also tests a cooler dye set with slate and indigo, which
separates more from the earth colours. The Onganda palette has no blue, so that
set is not in the code until the rule is changed on purpose.

## Page budget

A page holds at most four content sections, then a close.

1. **Open.** What it is, for whom, and the one thing it changes. The direction sets the hero form.
2. **Prove.** Show it working: a screen, a number, a quote, a map. Evidence before explanation.
3. **Explain.** How it works or what is inside, at the depth the reader needs to decide.
4. **Only if earned.** Access, price, risk or limits. Write the reason in the brief. No reason, no section.
5. **Close.** One call to action or the footer. Never a fifth content section.

Most pages need three. If a section only repeats the one above in other words, cut it.

### Three bullets at most

A bulleted list holds three items at most. Cards, tables and grids can hold
more when the content needs them.

### Fit

A section ends where its content ends. A short statement shares its section
with what supports it, instead of floating alone in a full-height band.

### Sites can have pages

A marketing site can run to two or three pages: the landing page sells, and the
others carry detail such as coverage or data.

Data on a marketing page stays high level: a shaded map or a single view of
coverage, with no internal numbers, findings or commentary. Its job is to make
the reader want to ask for the detail.

### Chat answers

An assistant answers as fully as the record allows. Give the steps, the
comparison or the chart instead of telling the reader where to look, and say
plainly what is missing or held for review. Use the system's components inside
the answer: steps, tables, before-and-after blocks, small annotated charts and
source cards. A chat panel should not end in empty space; follow-up questions
and the sources fill it.

### Marketing pages sell

A marketing page says what is sold in one line, under about 44 characters, then
one or two short sentences and one action. It carries no statistics, coverage
counts or data findings: those belong in the product and in documents. Cut any
sentence that explains the process or the language of the sources.

Write it the way a capable colleague explains the business. True, interesting
points stay, said plainly: "Deals often slow down on exchange controls,
licensing or finding a buyer at exit." Avoid slogans, fragments for effect, and
the tone of a technical document.

The hero shows the product doing its job. Put one real artefact in front, such as
a change record with its removed and added lines, and a quiet context layer behind
it, such as the board of markets it belongs to, with the item that just changed
highlighted and tagged "New". The artefact may overlap the layer on purpose. Keep
it to one artefact and label sample text as a sample.

## Voice

Write like the person who did the work. Short pages, plain words, facts a
reader can check.

| Cut | Write |
|---|---|
| It's not just a model. It's a movement. | The model answers in Oshiwambo and Otjiherero. |
| Unlock the power of AI for Namibian clinics. | Runs triage on a clinic laptop, without a signal. |
| Fast, secure and scalable. | Transcribes an hour of audio in four minutes on one GPU. |
| In a world where data drives everything... | Most of Namibia's languages have almost no recorded speech online. |
| Ready to transform your clinic? | Book a pilot for your clinic. |
| Trusted by leading institutions. | Used in 38 clinics in Oshana and Ohangwena since June. |
| Our robust, seamless platform... | Say what it does. Let the reader decide if it is good. |

- **Numbers:** a number the reader can picture. Round only when precision is noise.
- **Names:** Oshiwambo names carry an English gloss the first time.
- **Length:** one idea per sentence, 25 words at most. Vary the length.
- **Punctuation:** no em dashes. Full stops over semicolons. No exclamation marks.
- **Claims:** every claim names its evidence or goes.
- **Words we cut:** unlock, empower, leverage, seamless, robust, cutting-edge, revolutionise, journey, delve, elevate, harness, game-changing, AI-powered, next-generation, world-class.
- **The test:** would a colleague say this sentence out loud, and would the listener understand it once?

## Annotations

Every surface can point at the thing that matters.

- **Tab label.** A filled block of caps on a hairline that runs to the edge.
  `SectionHeader` draws it. It names a section, introduces a pull quote or tags
  a chart. Two per screen at most.
- **Pull quote.** A tab label, then the quote at display size with an ochre bar
  6 to 8 px wide beside it, then who said it, by role and place. One per section.
- **Charts lead with the finding.** A kicker bar, a headline that states what
  the chart found (ten words or fewer), a subtitle with the measure and unit,
  one callout on the point that proves it (a 2 px rule, a bold lead and one
  sentence, a leader line when it sits away from the point), and a source line.
  The highlighted series takes the accent; everything else turns stone.
- **Cards and documents.** A numbered marker sits on the exact line; its note
  sits in the margin with the same colour and number. Two to four notes per
  card; past that, use a list.

Rules: one headline finding per chart; annotations sit on top and nothing
crosses them; twelve words, then stop; a marker and its note share colour and
number; a label names something; say where the data came from.

## Cards

The four corner squares are retired: they made every card look the same. A
card's identity now comes from a top rule (`PixelTopRule`), a field of dye, or
the system icon. A page uses three card families at most, picked from its
direction first and its content second. Peers in a row share one height.

Families: ledger row, step card, colour field, annotated panel, story card,
numeral card, quote card, inverse card, notice card.
