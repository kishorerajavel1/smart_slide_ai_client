import { useEffect, useState } from "react"
import { UploadPanel } from "@/components/presentation/upload-panel"
import { useAppDispatch, useAppSelector } from "@/hooks/use-redux"
import { addRun } from "@/toolkit/common/common.slice"
import type { Spec, UploadedSource } from "@/types/presentation"
import PresentationTemplate from "@/components/presentation/presentation-template"

const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"

type RunStatus = "idle" | "processing" | "ready"

export function HomePage() {
  const currentRun = useAppSelector((state) => state.common.currentRun)
  const dispatch = useAppDispatch()
  const [status, setStatus] = useState<RunStatus>("idle")
  const [progress, setProgress] = useState(18)
  const [error, setError] = useState<string | null>(null)
  const [currentSlide, setCurrentSlide] = useState(0)

  const spec = currentRun?.spec ?? null

  useEffect(() => {
    if (spec) {
      setStatus("ready")
      setProgress(100)
    } else {
      setStatus("idle")
      setProgress(18)
    }
  }, [spec])

  useEffect(() => {
    if (status !== "processing") return
    setProgress(22)
    const timer = setInterval(() => {
      setProgress((value) => Math.min(96, value + Math.random() * 7))
    }, 900)
    return () => clearInterval(timer)
  }, [status])

  const handleGenerate = async ({ pdf, deck }: { pdf: File; deck: File }) => {
    setStatus("processing")
    setError(null)
    setCurrentSlide(0)
    try {
      const sources: UploadedSource[] = [
        {
          id: crypto.randomUUID(),
          name: pdf.name,
          type: pdf.type,
          url: URL.createObjectURL(pdf),
          kind: "pdf",
        },
        {
          id: crypto.randomUUID(),
          name: deck.name,
          type: deck.type,
          url: URL.createObjectURL(deck),
          kind: "deck",
        },
      ]
      const form = new FormData()
      form.append("business_pdf", pdf)
      form.append("sample_deck", deck)
      const res = await fetch(`${apiBase}/api/v1/presentation/generate/store`, {
        method: "POST",
        body: form,
      })
      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`)
      }
      const body = await res.json()
      dispatch(addRun({ spec: body.spec as Spec, sources }))
      setStatus("ready")
      setProgress(100)
    } catch (err: any) {
      setStatus("idle")
      setError(err?.message || "Generation failed")
      setProgress(24)
    }
  }

  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="gap-4 h-full">
        <div className="relative h-full rounded-lg border border-primary/10 bg-linear-to-br from-white via-white to-primary/5 p-4 shadow-sm">
          {!spec && (
            <div className="absolute inset-0 flex items-center justify-center">
              <UploadPanel
                onSubmit={handleGenerate}
                isLoading={status === "processing"}
                progress={progress}
                error={error}
              />
            </div>
          )}
          {
            spec && <PresentationTemplate spec={spec} currentSlide={currentSlide} setCurrentSlide={setCurrentSlide} />
          }
        </div>
      </div>
    </div>
  )
}
