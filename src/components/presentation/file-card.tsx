import { FileText } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import type { UploadedSource } from "@/types/presentation"

type FileCardProps = {
  file: UploadedSource
  onPreview: (file: UploadedSource) => void
}

export function FileCard({ file, onPreview }: FileCardProps) {
  return (
    <Card onClick={() => onPreview(file)} className="w-full border-dashed bg-muted/40 hover:border-primary/60 hover:bg-primary/5 transition-colors p-4">
      <CardContent className="flex items-center justify-center gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileText className="size-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
