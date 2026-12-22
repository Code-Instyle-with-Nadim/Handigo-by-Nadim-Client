import DeshboardSidebar from "@/components/dashboard/DeshboardSidebar"
import { DashboardTopBarUser } from "@/components/dashboard/dashboard-top-bar-user"
import { ThemeToggle } from "@/components/site/theme-toggle"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <DeshboardSidebar />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b border-border/60 bg-background/85 px-3 backdrop-blur">
          <SidebarTrigger className="-ml-1" />
          <span aria-hidden="true" className="h-4 w-px bg-border" />
          <p className="text-[10px] font-bold tracking-[0.14em] text-muted-foreground/70 uppercase">
            HandiGo! workspace
          </p>
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <DashboardTopBarUser />
          </div>
        </header>

        <div className="min-w-0 flex-1">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default DashboardLayout
