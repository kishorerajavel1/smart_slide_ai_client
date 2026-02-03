import { useSidebar } from "@/components/ui/sidebar"
import { User2Icon } from "lucide-react"

const Footer = () => {
    const { open } = useSidebar()
    return <div className="flex items-center justify-center gap-3 rounded-lg border bg-muted/60 px-2 py-2 h-8">
        <User2Icon size={16} />
        {open &&
            <div className="leading-tight">
                <p className="text-sm font-semibold">Guest</p>
            </div>
        }
    </div>
}

export default Footer
