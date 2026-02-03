import PptxGenJS from "pptxgenjs";

import type { MediaEntry, Spec } from "@/types/presentation";

const EMU_PER_INCH = 914400;
const DEFAULT_WIDTH_IN = 10;
const DEFAULT_HEIGHT_IN = 5.625;

function emuToInches(value?: number | null): number | undefined {
  if (value == null) return undefined;
  return value / EMU_PER_INCH;
}

function normalizeColor(value?: string | null, fallback?: string): string | undefined {
  if (!value) return fallback;
  const hex = value.match(/#([0-9a-fA-F]{6})/);
  if (hex) return hex[1].toUpperCase();

  const rgb = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgb) {
    const toHex = (num: string) => {
      const v = Math.max(0, Math.min(255, parseInt(num, 10)));
      return v.toString(16).padStart(2, "0").toUpperCase();
    };
    return `${toHex(rgb[1])}${toHex(rgb[2])}${toHex(rgb[3])}`;
  }

  return fallback;
}

function alignmentToPptx(alignment?: string | null): any["align"] {
  if (!alignment) return undefined;
  if (alignment.includes("CENTER")) return "center";
  if (alignment.includes("RIGHT")) return "right";
  if (alignment.includes("JUSTIFY") || alignment.includes("DISTR")) return "justify";
  return "left";
}

function buildMediaMap(media: MediaEntry[] | undefined) {
  const map: Record<string, MediaEntry> = {};
  media?.forEach((entry) => {
    if (entry.id) {
      map[entry.id] = entry;
    }
  });
  return map;
}

function resolveImageProps(entry?: MediaEntry): any | undefined {
  if (!entry) return undefined;
  const raw = entry.data_url || entry.url;
  if (!raw) return undefined;

  if (raw.startsWith("data:")) {
    const parts = raw.split(",", 2);
    const data = parts.length === 2 ? parts[1] : raw;
    return { data };
  }

  return { path: raw };
}

function resolvePosition(
  position: any,
  slideWidth: number,
  slideHeight: number
): { x: number; y: number; w: number; h: number } {
  const pct = position?.pct || {};
  const emu = position?.emu || {};

  const rawW = pct.w != null ? pct.w * slideWidth : emuToInches(emu.w);
  const rawH = pct.h != null ? pct.h * slideHeight : emuToInches(emu.h);
  const w = rawW && rawW > 0 ? rawW : Math.max(slideWidth * 0.25, 1);
  const h = rawH && rawH > 0 ? rawH : Math.max(slideHeight * 0.25, 1);

  const x = pct.x != null ? pct.x * slideWidth : emuToInches(emu.x) || 0;
  const y = pct.y != null ? pct.y * slideHeight : emuToInches(emu.y) || 0;

  return { x, y, w, h };
}

function buildTextRuns(
  paragraphs: any[] | undefined,
  fallbackColor?: string
): any[] {
  const payload = paragraphs && paragraphs.length > 0 ? paragraphs : [];
  if (payload.length === 0) return [];

  const runs: any[] = [];

  payload.forEach((paragraph, idx) => {
    const innerRuns =
      paragraph?.runs && paragraph.runs.length > 0
        ? paragraph.runs
        : [{ text: paragraph?.text ?? "" }];

    innerRuns.forEach((run: any) => {
      if (!run?.text) return;
      const color = normalizeColor(run?.font?.color, fallbackColor);
      runs.push({
        text: run.text,
        options: {
          fontFace: run?.font?.name || undefined,
          fontSize: run?.font?.size_pt || undefined,
          bold: !!run?.font?.bold,
          italic: !!run?.font?.italic,
          color,
        },
      });
    });

    if (idx < payload.length - 1) {
      runs.push({ text: "\n" });
    }
  });

  return runs;
}

export async function downloadPptxFromSpec(
  spec: Spec,
  fileName = "presentation.pptx"
) {
  const slides = spec?.slides || [];
  if (slides.length === 0) {
    throw new Error("No slides available to download.");
  }

  const slideWidth =
    emuToInches(spec?.slide_size?.width_emu) || DEFAULT_WIDTH_IN;
  const slideHeight =
    emuToInches(spec?.slide_size?.height_emu) || DEFAULT_HEIGHT_IN;

  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "CUSTOM", width: slideWidth, height: slideHeight });
  pptx.layout = "CUSTOM";

  const mediaMap = buildMediaMap(spec?.media);

  slides.forEach((slideSpec) => {
    const slide = pptx.addSlide();

    const bgMediaId = (slideSpec.background as any)?.media_id;
    const bgImage = bgMediaId ? resolveImageProps(mediaMap[bgMediaId]) : undefined;
    const bgColor = normalizeColor(slideSpec.background?.color);
    if (bgImage?.data) slide.background = { data: bgImage.data };
    else if (bgImage?.path) slide.background = { path: bgImage.path };
    else if (bgColor) slide.background = { color: bgColor };

    const sortedElements = [...(slideSpec.elements || [])].sort((a, b) => {
      const za = a.z_order ?? 0;
      const zb = b.z_order ?? 0;
      return za - zb;
    });

    sortedElements.forEach((el) => {
      const { x, y, w, h } = resolvePosition(
        el.position,
        slideWidth,
        slideHeight
      );
      const rotation = el.rotation ?? 0;

      if (el.type === "image" && el.media_id) {
        const src = resolveImageProps(mediaMap[el.media_id]);
        if (!src) return;
        slide.addImage({ ...src, x, y, w, h, rotate: rotation });
        return;
      }

      const fillImgId = el.fill?.image?.media_id;
      if (fillImgId) {
        const src = resolveImageProps(mediaMap[fillImgId]);
        if (src) {
          slide.addImage({ ...src, x, y, w, h, rotate: rotation });
        }
      }

      if (el.type === "text") {
        const textRuns = buildTextRuns(
          el.paragraphs?.length ? el.paragraphs : [{ text: el.text }],
          normalizeColor(el.fill?.color)
        );
        if (textRuns.length === 0) return;

        slide.addText(textRuns, {
          x,
          y,
          w,
          h,
          align: alignmentToPptx(el.paragraphs?.[0]?.alignment),
          rotate: rotation,
        });
      }
    });
  });

  await pptx.writeFile({ fileName });
}
