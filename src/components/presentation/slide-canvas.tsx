import type { CSSProperties } from "react"
import { useLayoutEffect, useMemo, useRef, useState } from "react"

import type { MediaEntry, Slide } from "@/types/presentation"

const EMU_PER_INCH = 914400

function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect
      if (rect) setSize({ width: rect.width, height: rect.height })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return { ref, size }
}

function parseColor(value?: string | null, fallback = "#ffffff") {
  if (!value) return fallback
  if (value.startsWith("#") || value.startsWith("rgb")) return value
  return fallback
}

function alignmentToCss(
  alignment?: string | null
): "left" | "right" | "center" | "justify" | undefined {
  if (!alignment) return undefined
  if (alignment.includes("CENTER")) return "center"
  if (alignment.includes("RIGHT")) return "right"
  if (alignment.includes("JUSTIFY") || alignment.includes("DISTR"))
    return "justify"
  return "left"
}

function fontFamily(fontName?: string | null) {
  const base = '"Montserrat", "Inter", "Arial", sans-serif'
  if (!fontName) return base
  return `${fontName}, ${base}`
}

function mediaSource(entry?: MediaEntry): string | undefined {
  if (!entry) return undefined
  return entry.data_url || entry.url || undefined
}

function ptToPx(
  sizePt?: number | null,
  slideWidthEmu?: number | null,
  containerWidth?: number | null
) {
  if (!sizePt || !slideWidthEmu || !containerWidth) return undefined
  const slideInches = slideWidthEmu / EMU_PER_INCH
  const pxPerInch = containerWidth / slideInches
  return (sizePt / 72) * pxPerInch
}

export function SlideCanvas({
  slide,
  media,
  slideSize,
  className,
  style,
}: {
  slide: Slide
  media: Record<string, MediaEntry>
  slideSize: { width?: number | null; height?: number | null }
  className?: string
  style?: CSSProperties
}) {
  const { ref, size } = useElementSize<HTMLDivElement>()
  const sortedElements = useMemo(() => {
    return [...(slide.elements || [])].sort((a, b) => {
      const za = a.z_order ?? 0
      const zb = b.z_order ?? 0
      return za - zb
    })
  }, [slide.elements])

  const bgMediaId = (slide.background as any)?.media_id
  const bgImage = bgMediaId ? mediaSource(media[bgMediaId]) : undefined
  const bgColor = parseColor(slide.background?.color, "#0b0b0b")

  return (
    <div
      ref={ref}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: bgImage ? "transparent" : bgColor,
        backgroundImage: bgImage ? `url(${bgImage})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
        borderRadius: 6,
        ...style,
      }}
    >
      {sortedElements.map((el, idx) => {
        const pos = el.position?.pct || {}
        const left = pos.x != null ? `${pos.x * 100}%` : undefined
        const top = pos.y != null ? `${pos.y * 100}%` : undefined
        const width = pos.w != null ? `${pos.w * 100}%` : undefined
        const height = pos.h != null ? `${pos.h * 100}%` : undefined
        const rotation = el.rotation ? `rotate(${el.rotation}deg)` : undefined

        const baseStyle: CSSProperties = {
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
        }

        if (el.type === "image" && el.media_id) {
          const src = mediaSource(media[el.media_id])
          if (!src) return null
          return (
            <img
              key={idx}
              src={src}
              alt={el.name || `image-${idx}`}
              style={{ ...baseStyle, objectFit: "cover" }}
            />
          )
        }

        const fillImgId = el.fill?.image?.media_id
        const fillImg = fillImgId ? mediaSource(media[fillImgId]) : undefined
        const shapeBg = {
          backgroundColor: parseColor(
            el.fill?.color,
            fillImg ? "transparent" : "transparent"
          ),
          backgroundImage: fillImg ? `url(${fillImg})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }

        if (el.type === "text") {
          const paragraphs =
            el.paragraphs && el.paragraphs.length > 0
              ? el.paragraphs
              : [
                {
                  text: el.text,
                  runs: [{ text: el.text, font: undefined }],
                },
              ]
          return (
            <div
              key={idx}
              style={{
                ...baseStyle,
                ...shapeBg,
                flexDirection: "column",
                gap: "4px",
              }}
            >
              {paragraphs.map((p, pi) => {
                const align = alignmentToCss(p.alignment)
                const runs =
                  p.runs && p.runs.length > 0
                    ? p.runs
                    : [{ text: p.text, font: undefined }]
                return (
                  <div
                    key={pi}
                    style={{
                      width: "100%",
                      textAlign: align,
                      color: parseColor(
                        runs[0]?.font?.color,
                        parseColor(el.fill?.color, "#ffffff")
                      ),
                      lineHeight: 1.2,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {runs.map((r, ri) => {
                      const fontSize = ptToPx(
                        r.font?.size_pt ?? undefined,
                        slideSize.width ?? undefined,
                        size.width || undefined
                      )
                      return (
                        <span
                          key={ri}
                          style={{
                            fontFamily: fontFamily(r.font?.name),
                            fontWeight: r.font?.bold ? 700 : 400,
                            fontStyle: r.font?.italic ? "italic" : "normal",
                            fontSize: fontSize ?? "1rem",
                            color: parseColor(
                              r.font?.color,
                              parseColor(el.fill?.color, "#ffffff")
                            ),
                            textShadow: "0 1px 3px rgba(0,0,0,0.35)",
                          }}
                        >
                          {r.text}
                        </span>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          )
        }

        return <div key={idx} style={{ ...baseStyle, ...shapeBg }} />
      })}
    </div>
  )
}
