import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { History } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/hooks/use-redux"
import { setCurrentRun } from "@/toolkit/common/common.slice"
import PresentationTemplate from "@/components/presentation/presentation-template"

export function HistoryPage() {
  const history = useAppSelector((state) => state.common.history)
  const dispatch = useAppDispatch()
  const [params] = useSearchParams()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const paramId = params.get("run")
    if (paramId) {
      setSelectedId(paramId)
    } else if (!selectedId && history[0]) {
      setSelectedId(history[0].id)
    }
  }, [params, history, selectedId])

  const selectedRun = useMemo(
    () => history.find((item: any) => item.id === selectedId) ?? history[0] ?? null,
    [history, selectedId]
  )

  useEffect(() => {
    if (selectedRun) {
      dispatch(setCurrentRun(selectedRun))
      setCurrentSlide(0)
    }
  }, [selectedRun, dispatch])

  if (history.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 rounded-2xl border bg-white/80 p-6 text-center shadow-sm">
        <History className="size-6 text-muted-foreground" />
        <p className="text-lg font-medium">No decks yet</p>
        <p className="text-sm text-muted-foreground">
          Generate your first presentation to see it here.
        </p>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="relative h-full rounded-lg border border-primary/10 bg-linear-to-br from-white via-white to-primary/5 p-4 shadow-sm">
        <PresentationTemplate
          spec={selectedRun?.spec ?? { slides: [] }}
          currentSlide={currentSlide}
          setCurrentSlide={setCurrentSlide}
        />
      </div>
    </div>
  )
}
