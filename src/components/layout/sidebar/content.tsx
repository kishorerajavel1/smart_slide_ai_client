import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarSeparator, useSidebar } from "@/components/ui/sidebar"
import { useAppSelector } from "@/hooks/use-redux"
import { Home, Plus } from "lucide-react"
import { useLocation, useNavigate } from "react-router-dom"
import { useAppDispatch } from "@/hooks/use-redux"
import { setCurrentRun } from "@/toolkit/common/common.slice"

const Content = () => {
    const history = useAppSelector((state) => state.common.history)
    const dispatch = useAppDispatch()
    const location = useLocation()
    const navigate = useNavigate()
    const { open } = useSidebar()

    const navItems = [
        {
            key: "/",
            label: "Home",
            icon: Home,
        }
    ]

    const onCreatePresentation = () => {
        navigate("/");
        dispatch(setCurrentRun(null))
    }

    return <SidebarContent className="overflow-x-hidden">
        <SidebarGroup>
            <SidebarGroupContent>
                <SidebarMenu className="space-y-2">
                    <Button onClick={onCreatePresentation}><Plus />{open ? "Create Presentation" : ""}</Button>
                    {navItems.map((item) => (
                        <SidebarMenuItem key={item.key}>
                            <SidebarMenuButton
                                isActive={location.pathname === item.key}
                                onClick={() => navigate(item.key)}
                                tooltip={item.label}
                            >
                                <item.icon className="size-4" />
                                <span>{item.label}</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
        <SidebarSeparator />
        <SidebarGroup>
            <SidebarGroupLabel>Recent decks</SidebarGroupLabel>
            <SidebarGroupContent>
                {open &&
                    <div className="flex flex-col gap-2">
                        {history.length === 0 && (
                            <p className="px-2 text-xs text-muted-foreground">
                                Generated presentations will appear here.
                            </p>
                        )}
                        {history.slice(0, 6).map((run: any) => (
                            <SidebarMenuItem key={run.id}>
                                <SidebarMenuButton
                                    size="sm"
                                    variant="outline"
                                    onClick={() => navigate(`/history?run=${run.id}`)}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="text-[11px] font-medium">
                                            Deck #{history.length - history.indexOf(run)}
                                        </span>
                                        <Badge variant="secondary" className="text-[10px]">
                                            {new Date(run.createdAt).toLocaleTimeString([], {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </Badge>
                                    </div>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </div>
                }
            </SidebarGroupContent>
        </SidebarGroup>
    </SidebarContent>
}

export default Content
