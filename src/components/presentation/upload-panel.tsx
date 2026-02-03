import { useMemo, useState } from "react"
import { FileUp, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldContent, FieldLabel, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
// import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { useSidebar } from "../ui/sidebar"

type UploadPanelProps = {
  disabled?: boolean
  onSubmit: (files: { pdf: File; deck: File }) => Promise<void>
  isLoading: boolean
  progress: number
  error?: string | null
}

export function UploadPanel({
  disabled,
  onSubmit,
  isLoading,
  progress,
  error,
}: UploadPanelProps) {
  const { setOpen } = useSidebar()
  const [pdf, setPdf] = useState<File | null>(null)
  const [deck, setDeck] = useState<File | null>(null)

  const canSubmit = useMemo(
    () => !!pdf && !!deck && !isLoading && !disabled,
    [pdf, deck, isLoading, disabled]
  )

  const handleSubmit = async () => {
    if (!pdf || !deck) return
    setOpen(false)
    await onSubmit({ pdf, deck })
  }

  return (
    <Card className="max-w-xl w-full border-dashed border-primary/15 bg-linear-to-br from-white via-white to-primary/5 shadow-xl">
      <CardHeader className="text-center space-y-2">
        <CardTitle className="flex items-center justify-center gap-2 text-lg">
          <FileUp className="size-5 text-primary" />
          Upload to generate slides
        </CardTitle>
        <CardDescription>
          Drop in your context PDF and on-brand deck to start a tailored
          generation run.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FieldSet className="gap-4">
          <Field>
            <FieldLabel>Business PDF</FieldLabel>
            <FieldContent className="gap-2">
              <Input
                type="file"
                accept=".pdf"
                onChange={(e) => setPdf(e.target.files?.[0] ?? null)}
              />
              <p className="text-xs text-muted-foreground">
                We read tone, proof points, and narrative direction.
              </p>
            </FieldContent>
          </Field>
          {/* <Separator /> */}
          <Field>
            <FieldLabel>Sample PPT / PPTX</FieldLabel>
            <FieldContent className="gap-2">
              <Input
                type="file"
                accept=".ppt,.pptx"
                onChange={(e) => setDeck(e.target.files?.[0] ?? null)}
              />
              <p className="text-xs text-muted-foreground">
                Used as the style blueprint for the generated slides.
              </p>
            </FieldContent>
          </Field>
        </FieldSet>
        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}
        <div className={cn("flex flex-col gap-3", isLoading ? "opacity-80" : "")}>
          <Button
            size="lg"
            disabled={!canSubmit}
            onClick={handleSubmit}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Sparkles className="size-4 animate-pulse" />
                Generating slides…
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Generate with AI
              </>
            )}
          </Button>
          {isLoading && (
            <div className="space-y-2">
              <Progress value={progress} />
              <p className="text-xs text-muted-foreground">
                Uploading & synthesizing. Feel the AI at work.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
