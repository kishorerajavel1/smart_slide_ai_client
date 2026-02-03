import type { MediaEntry, Spec, UploadedSource } from "@/types/presentation"
import { SlideCanvas } from "./slide-canvas"
import { Skeleton } from "../ui/skeleton"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import PreviewListPanel from "./preview-list-panel"
import { useMemo, useState } from "react"
import FilePreviewDialog from "../dialogs/file-preview-dialog"
import { Download } from "lucide-react"

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"

const PresentationTemplate = ({ spec, currentSlide, setCurrentSlide }: { spec: Spec, currentSlide: number, setCurrentSlide: (index: number) => void }) => {
    const slides = spec?.slides ?? []
    const [previewFile, setPreviewFile] = useState<UploadedSource | null>(null)
    const [isDownloading, setIsDownloading] = useState(false)

    const mediaMap = useMemo(() => {
        const map: Record<string, MediaEntry> = {}
        if (spec?.media) {
            spec.media.forEach((m) => {
                map[m.id] = m
            })
        }
        return map
    }, [spec])

    const handleDownload = async () => {
        if (!slides.length || isDownloading) return
        try {
            setIsDownloading(true)
            const res = await fetch(`${API_BASE}/api/v1/presentation/download`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ spec }),
            })
            if (!res.ok) {
                throw new Error(`Download failed (${res.status})`)
            }
            const blob = await res.blob()
            const url = URL.createObjectURL(blob)
            const link = document.createElement("a")
            link.href = url
            link.download = "presentation.pptx"
            link.click()
            URL.revokeObjectURL(url)
        } catch (error) {
            console.error("Failed to download presentation", error)
        } finally {
            setIsDownloading(false)
        }
    }

    return (
        <>
            <div className="flex h-full gap-4">
                <div className="flex flex-1 w-4/5 flex-col gap-3">
                    <div className="flex items-center justify-between rounded-xl border bg-muted/50 px-4 py-2 text-sm">
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-[11px]">
                                Slide {slides.length ? currentSlide + 1 : 0} of {slides.length || 0}
                            </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button onClick={handleDownload} disabled={isDownloading || slides.length === 0}>
                                <Download />
                                {isDownloading ? "Preparing..." : "Download"}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
                                disabled={currentSlide === 0 || slides.length === 0}
                            >
                                Prev
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
                                disabled={slides.length === 0 || currentSlide === slides.length - 1}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                    <div className="relative aspect-video flex-1 overflow-hidden rounded-lg border bg-linear-to-br from-slate-900 via-slate-800 to-slate-900">
                        <div className="h-full w-full">
                            {slides.length > 0 ? (
                                <SlideCanvas
                                    slide={slides[currentSlide]}
                                    media={mediaMap}
                                    slideSize={{
                                        width: spec?.slide_size?.width_emu ?? null,
                                        height: spec?.slide_size?.height_emu ?? null,
                                    }}
                                    className="h-full w-full"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center">
                                    <div className="space-y-3 text-center">
                                        <Skeleton className="mx-auto h-6 w-40" />
                                        <Skeleton className="mx-auto h-4 w-64" />
                                        <Skeleton className="mx-auto h-4 w-52" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div className="w-1/5">
                    <PreviewListPanel onPreview={setPreviewFile} setCurrentSlide={setCurrentSlide} currentSlide={currentSlide} />
                </div>
            </div>
            <FilePreviewDialog
                previewFile={previewFile}
                setPreviewFile={setPreviewFile}
            />
        </>
    )
}

export default PresentationTemplate
