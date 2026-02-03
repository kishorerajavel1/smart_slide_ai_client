import { Outlet } from "react-router-dom"

import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarProvider,
  SidebarRail,
  SidebarInset
} from "@/components/ui/sidebar"
import Logo from "./sidebar/logo"
import Content from "./sidebar/content"
import Footer from "./sidebar/footer"


export function AppLayout() {

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-dvw bg-[radial-gradient(circle_at_10%_20%,rgba(59,130,246,0.12),transparent_32%),radial-gradient(circle_at_90%_10%,rgba(14,165,233,0.12),transparent_35%),linear-gradient(135deg,#f8fbff,#eef2f7)]">
        <Sidebar
          variant="sidebar"
          collapsible="icon"
          className="border-r "
        >
          <SidebarHeader className="px-1.5 py-4">
            <Logo />
          </SidebarHeader>
          <Content />
          <SidebarFooter className="pb-4">
            <Footer />
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset className="flex flex-1 bg-muted px-4 py-4 h-full">
          <Outlet />
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
