import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "../ui/button";

interface IFilePreviewDialogProps {
    previewFile: any;
    setPreviewFile: (file: any) => void;
}

const FilePreviewDialog = ({ previewFile, setPreviewFile }: IFilePreviewDialogProps) => {
    return (
        <Dialog
            open={!!previewFile}
            onOpenChange={(open) => {
                if (!open) setPreviewFile(null)
            }}
        >
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>{previewFile?.name}</DialogTitle>
                    <DialogDescription>
                        Preview of your uploaded source document.
                    </DialogDescription>
                </DialogHeader>
                <div className="h-[520px] overflow-hidden rounded-lg border bg-muted/50">
                    {previewFile?.type?.includes("pdf") ? (
                        <iframe
                            title={previewFile?.name}
                            src={previewFile?.url}
                            className="h-full w-full"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center p-6 text-center">
                            <div className="space-y-2">
                                <p className="text-sm font-medium">
                                    Preview is limited for this file type.
                                </p>
                                <p className="text-muted-foreground text-sm">
                                    Download the file to inspect it.
                                </p>
                                <Button asChild variant="outline" size="sm">
                                    <a href={previewFile?.url} download={previewFile?.name}>
                                        Download
                                    </a>
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default FilePreviewDialog
