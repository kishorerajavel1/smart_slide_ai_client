import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { PanelsLeftBottom } from "lucide-react";

export default function Logo() {
    const { open } = useSidebar()
    return (
        <div className="flex items-center gap-3 px-2 py-1">
            {open &&
                <div className={cn("flex size-10 items-center justify-center rounded-xl bg-linear-to-br from-white/10 via-white/15 to-blue-200 text-primary shadow-sm", {
                    "bg-none shadow-none": !open,
                })}>
                    <span className="text-lg font-semibold"><PanelsLeftBottom size={20} className="text-blue-500" /></span>
                </div>
            }
            {open &&
                <div className="leading-tight transition-all animate-in duration-300 delay-1000">
                    <p className="text-sm font-semibold text-nowrap">Smart Slide AI</p>
                    <p className="text-xs text-muted-foreground text-nowrap">Deck builder</p>
                </div>
            }
            <SidebarTrigger className="rounded-lg border border-primary/20 bg-white/70 hover:bg-primary/10 absolute right-2" />
        </div>
    )
}
