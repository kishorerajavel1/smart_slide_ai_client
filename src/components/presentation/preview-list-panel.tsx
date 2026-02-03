import { useMemo } from "react"

import { useAppSelector } from "@/hooks/use-redux"
import type { MediaEntry } from "@/types/presentation"
import { Label } from "../ui/label"
import { FileCard } from "./file-card"
import { ThumbnailStrip } from "./thumbnail-strip"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty"
import { FileText } from "lucide-react"

interface IPreviewListPanelProps {
    onPreview: (file: any) => void;
    setCurrentSlide: (index: number) => void;
    currentSlide: number
}

const PreviewListPanel = ({ onPreview, setCurrentSlide, currentSlide }: IPreviewListPanelProps) => {
    const currentRun = useAppSelector((state) => state.common.currentRun)
    const mediaMap = useMemo(() => {
        const map: Record<string, MediaEntry> = {}
        currentRun?.spec?.media?.forEach((m: any) => {
            if (m.id) map[m.id] = m
        })
        return map
    }, [currentRun?.spec?.media])

    return (
        <div className="w-full h-full space-y-4">
            <div className="max-h-[70dvh] overflow-y-auto">
                {
                    currentRun ?
                        <ThumbnailStrip
                            spec={currentRun?.spec}
                            mediaMap={mediaMap}
                            current={currentSlide}
                            onSelect={(idx) => setCurrentSlide(idx)}
                        /> :
                        <Empty>
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <FileText />
                                </EmptyMedia>
                                <EmptyTitle>No Slides Yet</EmptyTitle>
                                <EmptyDescription>Generate slides to see them here</EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                }
            </div>
            <div className="border-t w-full"></div>
            <div>
                <Label>Uploaded files</Label>
                {
                    currentRun?.sources.length ?
                        <div className="flex gap-1 mt-2">
                            {currentRun?.sources.map((file: any) => (
                                <FileCard key={file.id} file={file} onPreview={onPreview} />
                            ))}
                        </div> :
                        <Empty className="p-2!">
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <FileText />
                                </EmptyMedia>
                                <EmptyDescription>No Files Uploaded</EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                }
            </div>
        </div>
    )
}

export default PreviewListPanel
