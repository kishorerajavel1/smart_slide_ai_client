import { useLayoutEffect, useMemo, useRef, useState } from "react";
import sample from "./sample_response.json";

type MediaEntry = {
  id: string;
  data_url?: string | null;
  url?: string | null;
  content_type?: string | null;
};

type Position = {
  pct?: { x?: number | null; y?: number | null; w?: number | null; h?: number | null };
};

type RunFont = {
  name?: string | null;
  size_pt?: number | null;
  bold?: boolean | null;
  italic?: boolean | null;
  color?: string | null;
};

type Run = { text?: string; font?: RunFont };

type Paragraph = { text?: string; alignment?: string | null; runs?: Run[] };

type Element = {
  type?: string;
  name?: string;
  position?: Position;
  text?: string;
  media_id?: string;
  fill?: { color?: string | null; image?: { media_id?: string | null } | null };
  paragraphs?: Paragraph[];
  rotation?: number | null;
  z_order?: number | null;
  geometry?: string | null;
};

type Slide = {
  index: number;
  background?: { type?: string; color?: string | null; media_id?: string; relationship_id?: string };
  elements: Element[];
  layout?: string;
};

type Spec = {
  slide_size: { width_emu?: number | null; height_emu?: number | null };
  media: MediaEntry[];
  slides: Slide[];
};

const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const EMU_PER_INCH = 914400;

function mediaSource(entry?: MediaEntry): string | undefined {
  if (!entry) return undefined;
  return entry.data_url || entry.url || undefined;
}

function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) setSize({ width: rect.width, height: rect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, size };
}

function parseColor(value?: string | null, fallback = "#ffffff") {
  if (!value) return fallback;
  if (value.startsWith("#") || value.startsWith("rgb")) return value;
  return fallback;
}

function alignmentToCss(alignment?: string | null): "left" | "right" | "center" | "justify" | undefined {
  if (!alignment) return undefined;
  if (alignment.includes("CENTER")) return "center";
  if (alignment.includes("RIGHT")) return "right";
  if (alignment.includes("JUSTIFY") || alignment.includes("DISTR")) return "justify";
  return "left";
}

function fontFamily(fontName?: string | null) {
  const base = '"Montserrat", "Inter", "Arial", sans-serif';
  if (!fontName) return base;
  return `${fontName}, ${base}`;
}

function ptToPx(sizePt?: number | null, slideWidthEmu?: number | null, containerWidth?: number | null) {
  if (!sizePt || !slideWidthEmu || !containerWidth) return undefined;
  const slideInches = slideWidthEmu / EMU_PER_INCH;
  const pxPerInch = containerWidth / slideInches;
  return (sizePt / 72) * pxPerInch;
}

function SlideCanvas({
  slide,
  media,
  slideSize,
}: {
  slide: Slide;
  media: Record<string, MediaEntry>;
  slideSize: { width?: number | null; height?: number | null };
}) {
  const { ref, size } = useElementSize<HTMLDivElement>();
  const sortedElements = useMemo(() => {
    return [...(slide.elements || [])].sort((a, b) => {
      const za = a.z_order ?? 0;
      const zb = b.z_order ?? 0;
      return za - zb;
    });
  }, [slide.elements]);

  const bgMediaId = (slide.background as any)?.media_id;
  const bgImage = bgMediaId ? mediaSource(media[bgMediaId]) : undefined;
  const bgColor = parseColor(slide.background?.color, "#0b0b0b");

  return (
    <div
      ref={ref}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: bgImage ? "transparent" : bgColor,
        backgroundImage: bgImage ? `url(${bgImage})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {sortedElements.map((el, idx) => {
        const pos = el.position?.pct || {};
        const left = pos.x != null ? `${pos.x * 100}%` : undefined;
        const top = pos.y != null ? `${pos.y * 100}%` : undefined;
        const width = pos.w != null ? `${pos.w * 100}%` : undefined;
        const height = pos.h != null ? `${pos.h * 100}%` : undefined;
        const rotation = el.rotation ? `rotate(${el.rotation}deg)` : undefined;

        const baseStyle: React.CSSProperties = {
          position: "absolute",
          left,
          top,
          width,
          height,
          transform: rotation,
          transformOrigin: "top left",
          color: parseColor(el.fill?.color, "#ffffff"),
          overflow: "hidden",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "flex-start",
          padding: 0,
          pointerEvents: "none",
        };

        if (el.type === "image" && el.media_id) {
          const src = mediaSource(media[el.media_id]);
          if (!src) return null;
          return <img key={idx} src={src} alt={el.name || `image-${idx}`} style={{ ...baseStyle, objectFit: "cover" }} />;
        }

        const fillImgId = el.fill?.image?.media_id;
        const fillImg = fillImgId ? mediaSource(media[fillImgId]) : undefined;
        const shapeBg = {
          backgroundColor: parseColor(el.fill?.color, fillImg ? "transparent" : "transparent"),
          backgroundImage: fillImg ? `url(${fillImg})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        };

        if (el.type === "text") {
          const paragraphs =
            el.paragraphs && el.paragraphs.length > 0 ? el.paragraphs : [{ text: el.text, runs: [{ text: el.text, font: undefined }] }];
          return (
            <div key={idx} style={{ ...baseStyle, ...shapeBg, flexDirection: "column", gap: "4px" }}>
              {paragraphs.map((p, pi) => {
                const align = alignmentToCss(p.alignment);
                const runs = p.runs && p.runs.length > 0 ? p.runs : [{ text: p.text, font: undefined }];
                return (
                  <div
                    key={pi}
                    style={{
                      width: "100%",
                      textAlign: align,
                      color: parseColor(runs[0]?.font?.color, parseColor(el.fill?.color, "#ffffff")),
                      lineHeight: 1.2,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {runs.map((r, ri) => {
                      const fontSize = ptToPx(r.font?.size_pt ?? undefined, slideSize.width ?? undefined, size.width || undefined);
                      return (
                        <span
                          key={ri}
                          style={{
                            fontFamily: fontFamily(r.font?.name),
                            fontWeight: r.font?.bold ? 700 : 400,
                            fontStyle: r.font?.italic ? "italic" : "normal",
                            fontSize: fontSize ?? "1rem",
                            color: parseColor(r.font?.color, parseColor(el.fill?.color, "#ffffff")),
                            textShadow: "0 1px 3px rgba(0,0,0,0.35)",
                          }}
                        >
                          {r.text}
                        </span>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          );
        }

        return <div key={idx} style={{ ...baseStyle, ...shapeBg }} />;
      })}
    </div>
  );
}

export function ContextGeneratorPage() {
  const [pdf, setPdf] = useState<File | null>(null);
  const [pptx, setPptx] = useState<File | null>(null);
  const [spec, setSpec] = useState<Spec | null>((sample as any).spec || null);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaMap = useMemo(() => {
    const map: Record<string, MediaEntry> = {};
    if (spec?.media) {
      spec.media.forEach((m) => {
        map[m.id] = m;
      });
    }
    return map;
  }, [spec]);

  const onGenerate = async () => {
    if (!pdf || !pptx) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("business_pdf", pdf);
      form.append("sample_deck", pptx);
      // const res = await fetch(`${apiBase}/generate/context`, {
      //   method: "POST",
      //   body: form,
      // });
      const res = await fetch(`${apiBase}/api/v1/presentation/generate`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }
      const body = await res.json();
      setSpec(body.spec as Spec);
      setCurrent(0);
    } catch (err: any) {
      setError(err.message || "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const slides = spec?.slides || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
        <input type="file" accept=".pdf" onChange={(e) => setPdf(e.target.files?.[0] ?? null)} />
        <input type="file" accept=".ppt,.pptx" onChange={(e) => setPptx(e.target.files?.[0] ?? null)} />
        <button onClick={onGenerate} disabled={!pdf || !pptx || loading}>
          {loading ? "Generating..." : "Generate with AI"}
        </button>
        <button onClick={() => setSpec((sample as any).spec)} style={{ backgroundColor: "#475569" }}>
          Load Sample Response
        </button>
        {error && <span style={{ color: "red" }}>{error}</span>}
      </div>

      {slides.length > 0 && (
        <>
          <div
            style={{
              width: "100%",
              aspectRatio: "16/9",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              overflow: "hidden",
              boxShadow: "0 8px 30px rgba(0,0,0,0.15)",
              background: "#000",
            }}
          >
            <SlideCanvas
              slide={slides[current]}
              media={mediaMap}
              slideSize={{ width: spec?.slide_size?.width_emu ?? null, height: spec?.slide_size?.height_emu ?? null }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "12px" }}>
            <button onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0}>
              Prev
            </button>
            <span>
              {current + 1} / {slides.length}
            </span>
            <button onClick={() => setCurrent((c) => Math.min(slides.length - 1, c + 1))} disabled={current === slides.length - 1}>
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
