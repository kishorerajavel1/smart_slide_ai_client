import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { SlideCanvas } from "@/components/presentation/slide-canvas"
import type { MediaEntry, Spec } from "@/types/presentation"

type ThumbnailStripProps = {
  spec: Spec
  mediaMap: Record<string, MediaEntry>
  current: number
  onSelect: (index: number) => void
}

export function ThumbnailStrip({
  spec,
  mediaMap,
  current,
  onSelect,
}: ThumbnailStripProps) {
  return (
    <div className="flex flex-col gap-1 overflow-auto">
      {spec.slides.map((slide, idx) => (
        <Button
          key={slide.index}
          variant="ghost"
          className={cn(
            "w-full h-fit rounded-sm border p-0.5 transition-all",
            current === idx
              ? "border-blue-500 border-2 shadow-sm"
              : "border-transparent hover:border-blue-500 border-2"
          )}
          onClick={() => onSelect(idx)}
          aria-label={`Slide ${idx + 1}`}
        >
          <div className="pointer-events-none relative h-24 w-full">
            <SlideCanvas
              slide={slide}
              media={mediaMap}
              slideSize={{
                width: spec.slide_size?.width_emu ?? null,
                height: spec.slide_size?.height_emu ?? null,
              }}
              className=""
            />
          </div>
        </Button>
      ))}
    </div>
  )
}
