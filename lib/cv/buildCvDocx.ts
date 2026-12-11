import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import { projectGroupLabel } from "./groupLabels";
import { loadCvView, type CvView } from "./cvView";
import type { CvOptions } from "./options";
import { resolveLayout } from "./layout";
import { mainSections, sidebarSections, type CvSectionId } from "./sections";
import type { ShapedPhoto } from "./cvPhoto";
import { resolveTheme } from "./themes";

export type { CvVariant } from "./profileContent";

const FONT = "Arial";
const TEXT = "1F2937";
const MUTED = "4B5563";

type Block = Paragraph | Table;

const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" } as const;
const cellBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
const hex = (c: string) => c.replace("#", "").toUpperCase();
const fill = (color: string) => ({ type: ShadingType.CLEAR, color: "auto", fill: color }) as const;

interface Pal {
  accent: string;
  on: string;
  ink: string;
  mid: string;
  tint: string;
  dark: string;
}

/** Where a block is drawn: on the page (white), on a coloured band or sidebar (text in the "on" colour). */
type Surface = "page" | "accent";

const run = (text: string, o: { size?: number; bold?: boolean; italics?: boolean; color?: string } = {}) =>
  new TextRun({ text, size: o.size ?? 18, bold: o.bold, italics: o.italics, color: o.color ?? TEXT, font: FONT });

function build(view: CvView, options: CvOptions, photo: ShapedPhoto | undefined) {
  const th = resolveTheme(options.palette, options.accent);
  const pal: Pal = { accent: hex(th.accent), on: hex(th.on), ink: hex(th.ink), mid: hex(th.mid), tint: hex(th.tint), dark: hex(th.dark) };
  const l = view.labels;
  const layout = resolveLayout(options);
  const photoRun = () => (photo ? [new ImageRun({ type: photo.type, data: photo.data, transformation: { width: photo.width, height: photo.height } })] : []);

  // ── section headings ──
  const bar = (label: string, style: "fill" | "rule" | "side"): Paragraph =>
    style === "fill"
      ? new Paragraph({ shading: fill(pal.accent), spacing: { before: 220, after: 120 }, children: [run(label.toUpperCase(), { bold: true, color: pal.on })] })
      : new Paragraph({
          spacing: { before: 200, after: 100 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: style === "side" ? pal.on : pal.accent, space: 1 } },
          children: [run(label.toUpperCase(), { bold: true, color: style === "side" ? pal.on : pal.dark })],
        });

  const bullet = (text: string, surface: Surface = "page"): Paragraph =>
    surface === "page"
      ? new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [run(text)] })
      : new Paragraph({ indent: { left: 200, hanging: 200 }, spacing: { after: 40 }, children: [run("•  ", { color: pal.on, size: 16 }), run(text, { color: pal.on, size: 16 })] });

  const profile = (style: "fill" | "rule"): Block[] => [bar(l.profileTitle, style), new Paragraph({ spacing: { after: 140 }, children: [run(view.profile)] })];

  const competencies = (style: "fill" | "rule" | "side", surface: Surface): Block[] => [bar(l.competenciesTitle, style), ...view.competencies.map((c) => bullet(c, surface))];

  const projects = (style: "fill" | "rule"): Block[] =>
    view.projectGroups.length === 0
      ? []
      : [
          bar(l.projectsTitle, style),
          ...view.projectGroups.flatMap((g) => [
            ...(g.id ? [new Paragraph({ spacing: { before: 80, after: 20 }, keepNext: true, children: [run(projectGroupLabel(view.locale, g.id), { bold: true, color: pal.dark })] })] : []),
            ...g.projects.flatMap((p) => [
              new Paragraph({ spacing: { before: 60, after: 20 }, keepNext: true, children: [run(p.title, { bold: true, size: 21, color: pal.dark }), run(`    ${p.status} · ${p.host}`, { size: 16, color: MUTED })] }),
              ...(view.compactProjects ? [] : [new Paragraph({ spacing: { after: 20 }, children: [run(p.summary)] })]),
              new Paragraph({ spacing: { after: 60 }, children: [run(p.stack.join(" · "), { bold: true, size: 16, color: pal.ink })] }),
            ]),
          ]),
        ];

  const experience = (style: "fill" | "rule"): Block[] => [
    bar(l.experienceTitle, style),
    ...view.roles.flatMap((r) => [
      new Paragraph({ spacing: { before: 100, after: 20 }, keepNext: true, children: [run(r.title, { bold: true, size: 21, color: pal.dark }), run(`    ${r.period}`, { size: 16, color: MUTED })] }),
      new Paragraph({ spacing: { after: 60 }, keepNext: true, children: [run([r.company, r.location].filter(Boolean).join(" · "), { bold: true, size: 17, color: pal.ink })] }),
      ...r.highlights.map((h) => bullet(h)),
    ]),
    ...(view.otherRoles.length > 0
      ? [new Paragraph({ spacing: { before: 100, after: 40 }, keepNext: true, children: [run(l.otherExperienceTitle, { bold: true, size: 21, color: pal.dark })] }), ...view.otherRoles.map((r) => bullet(r))]
      : []),
  ];

  const knowledge = (style: "fill" | "rule" | "side", surface: Surface): Block[] => {
    if (surface === "accent")
      return [
        bar(l.knowledgeTitle, style),
        ...view.knowledge.flatMap((k) => [
          new Paragraph({ spacing: { before: 60, after: 0 }, keepNext: true, children: [run(k.area, { bold: true, size: 16, color: pal.on })] }),
          new Paragraph({ spacing: { after: 20 }, children: [run(k.detail, { size: 15, color: pal.on })] }),
        ]),
      ];
    return [
      bar(l.knowledgeTitle, style),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: view.knowledge.map(
          (k) =>
            new TableRow({
              cantSplit: true,
              children: [
                new TableCell({ borders: cellBorders, width: { size: 28, type: WidthType.PERCENTAGE }, shading: fill(pal.tint), margins: { top: 60, bottom: 60, left: 100, right: 100 }, children: [new Paragraph({ children: [run(k.area, { bold: true, size: 16, color: pal.dark })] })] }),
                new TableCell({ borders: cellBorders, width: { size: 72, type: WidthType.PERCENTAGE }, margins: { top: 60, bottom: 60, left: 120, right: 0 }, children: [new Paragraph({ children: [run(k.detail, { size: 17 })] })] }),
              ],
            }),
        ),
      }),
    ];
  };

  const credEntry = (surface: Surface) => (title: string, detail: string) => {
    const strong = surface === "accent" ? pal.on : "0F172A";
    const soft = surface === "accent" ? pal.on : MUTED;
    return new Paragraph({ spacing: { after: 60 }, keepLines: true, children: [run(`${title}  —  `, { bold: true, size: surface === "accent" ? 16 : 18, color: strong }), run(detail, { size: surface === "accent" ? 15 : 16, color: soft })] });
  };
  const education = (style: "fill" | "rule" | "side", surface: Surface): Block[] =>
    view.education.length === 0 ? [] : [bar(l.educationTitle, style), ...view.education.map((e) => credEntry(surface)(e.title, e.detail))];
  const certs = (style: "fill" | "rule" | "side", surface: Surface): Block[] =>
    view.certs.length === 0 ? [] : [bar(l.certsTitle, style), ...view.certs.map((c) => credEntry(surface)(c.title, c.detail))];

  const languages = (style: "fill" | "rule" | "side", surface: Surface): Block[] => {
    if (surface === "accent")
      return [bar(l.languagesTitle, style), ...view.languages.map((x) => new Paragraph({ spacing: { after: 30 }, children: [run(`${x.lang}  `, { bold: true, size: 16, color: pal.on }), run(x.level, { size: 15, color: pal.on })] }))];
    const chunks = Array.from({ length: Math.ceil(view.languages.length / 3) }, (_, i) => view.languages.slice(i * 3, i * 3 + 3));
    return [
      bar(l.languagesTitle, style),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: chunks.map(
          (chunk) =>
            new TableRow({
              cantSplit: true,
              children: chunk.map(
                (x) =>
                  new TableCell({
                    borders: cellBorders,
                    width: { size: 100 / 3, type: WidthType.PERCENTAGE },
                    margins: { top: 0, bottom: 0, left: 60, right: 60 },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, shading: fill(pal.accent), spacing: { after: 0 }, children: [run(x.lang, { bold: true, size: 17, color: pal.on })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: pal.tint } }, spacing: { after: 0 }, children: [run(x.level, { size: 16 })] }),
                    ],
                  }),
              ),
            }),
        ),
      }),
    ];
  };

  const gap = (style: string, surface: Surface): Block[] => (style === "fill" && surface === "page" ? [new Paragraph({ spacing: { after: 120 }, children: [] })] : []);
  /** One section by id, in the order chosen by the user (same ids and order as the print view). */
  const sectionBlocks = (ids: CvSectionId[], style: "fill" | "rule" | "side", surface: Surface): Block[] =>
    ids.flatMap((id): Block[] => {
      switch (id) {
        case "profile": return profile(style as "fill" | "rule");
        case "competencies": return [...competencies(style, surface), ...gap(style, surface)];
        case "projects": return projects(style as "fill" | "rule");
        case "experience": return experience(style as "fill" | "rule");
        case "knowledge": return [...knowledge(style, surface), ...gap(style, surface)];
        case "education": return education(style, surface);
        case "certs": return certs(style, surface);
        case "languages": return languages(style, surface);
      }
    });

  const footer: Block[] = [
    new Paragraph({ spacing: { before: 260 }, border: { top: { style: BorderStyle.SINGLE, size: 4, color: "D5DEE5" } }, children: [] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 40 }, children: [run(view.footerLine, { size: 15, color: MUTED })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 40 }, children: [run(l.footerNote, { italics: true, size: 15, color: MUTED })] }),
  ];

  const status = (color: string, soft: string): Paragraph[] => [
    new Paragraph({ spacing: { after: 20 }, children: [run(`${l.available} · ${l.seeking}`, { bold: true, size: 17, color })] }),
    new Paragraph({ children: [run(l.commitment, { size: 16, color: soft })] }),
  ];
  const identity = (name: string, roleColor: string, specColor: string): Paragraph[] => [
    new Paragraph({ spacing: { after: 40 }, children: [run("Vidal Reñao Lopelo", { bold: true, size: 40, color: name })] }),
    new Paragraph({ spacing: { after: 40 }, children: [run(view.role, { bold: true, size: 23, color: roleColor })] }),
    new Paragraph({ spacing: { after: 80 }, children: [run(view.specialties, { size: 18, color: specColor })] }),
  ];
  const contactLine = view.contact.join("  ·  ");
  const photoCell = (shade: boolean) =>
    new TableCell({
      borders: cellBorders,
      width: { size: 20, type: WidthType.PERCENTAGE },
      shading: shade ? fill(pal.accent) : undefined,
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 120, bottom: 120, left: 60, right: 160 },
      children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: photoRun() })],
    });

  // ── templates ──
  if (layout.template === "modern") {
    const sideChildren: Block[] = [
      ...(photo ? [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: photoRun() })] : []),
      ...view.contact.map((c) => new Paragraph({ spacing: { after: 30 }, children: [run(c, { size: 16, color: pal.on })] })),
      ...sectionBlocks(sidebarSections(options.sections), "side", "accent"),
    ];
    const mainChildren: Block[] = [...identity(pal.dark, pal.ink, TEXT), ...status(pal.dark, MUTED), ...sectionBlocks(mainSections(options.sections, true), "rule", "page")];
    const table = new Table({
      width: { size: 11906, type: WidthType.DXA },
      columnWidths: [3500, 8406],
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          children: [
            new TableCell({ borders: cellBorders, width: { size: 3500, type: WidthType.DXA }, shading: fill(pal.accent), margins: { top: 400, bottom: 300, left: 260, right: 220 }, children: sideChildren }),
            new TableCell({ borders: cellBorders, width: { size: 8406, type: WidthType.DXA }, margins: { top: 400, bottom: 300, left: 380, right: 520 }, children: mainChildren }),
          ],
        }),
      ],
    });
    return { margin: { top: 0, bottom: 567, left: 0, right: 0 }, children: [table, ...footer] as Block[] };
  }

  // One column (ats, classic, minimal, executive): header style and section bars come from the layout
  const margin = layout.compact ? { top: 540, bottom: 540, left: 620, right: 620 } : { top: 720, bottom: 720, left: 720, right: 720 };
  const band = layout.head === "band";
  const barStyle = layout.bars;
  const headColor = band ? pal.on : pal.dark;
  const headChildren: Paragraph[] = [
    ...identity(headColor, band ? pal.on : pal.ink, band ? pal.on : MUTED),
    new Paragraph({ spacing: { after: 40 }, children: [run(contactLine, { size: 17, color: band ? pal.on : MUTED })] }),
    ...status(headColor, band ? pal.on : MUTED),
  ];
  const headTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: cellBorders,
            width: { size: photo ? 80 : 100, type: WidthType.PERCENTAGE },
            shading: band ? fill(pal.accent) : undefined,
            margins: band ? { top: 160, bottom: 160, left: 220, right: 120 } : { top: 60, bottom: 60, left: 0, right: 120 },
            children: headChildren,
          }),
          ...(photo ? [photoCell(band)] : []),
        ],
      }),
    ],
  });
  return {
    margin,
    children: [
      headTable,
      ...(layout.head === "line" ? [new Paragraph({ spacing: { after: 60 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: pal.accent } }, children: [] })] : [new Paragraph({ spacing: { after: 80 }, children: [] })]),
      ...sectionBlocks(mainSections(options.sections, false), barStyle, "page"),
      ...footer,
    ] as Block[],
  };
}

/** Word version of the CV: same data (CvView), template, palette and photo options as the print view. */
export async function buildCvDocx(locale: string, options: CvOptions, photo?: ShapedPhoto): Promise<Buffer> {
  return buildCvDocxFromView(await loadCvView(locale, options), options, photo);
}

/** Same document from an already resolved view (used by tests, which have no Next.js request context). */
export async function buildCvDocxFromView(view: CvView, options: CvOptions, photo?: ShapedPhoto): Promise<Buffer> {
  const { margin, children } = build(view, options, options.photo ? photo : undefined);
  const doc = new Document({
    creator: "Vidal Reñao Lopelo",
    title: `CV ${view.role}`,
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin } }, children }],
  });
  return Packer.toBuffer(doc);
}
