import Link from "next/link"
import { Button } from "@/components/ui/button"
import { DashboardStats } from "@/components/admin/dashboard-stats"
import { ContentTypeChart } from "@/components/admin/content-type-chart"
import { RecentActivities } from "@/components/admin/recent-activities"
import { Book, Users, FileText } from "lucide-react"
import testData from "@/lib/data.json"

export default function AdminDashboard() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background px-6 py-3">
        <div className="container flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <Book className="h-6 w-6 text-rose-500" />
            <span>MonJournal Admin</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="outline">Retour au site</Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1 py-6">
        <div className="container grid gap-6 md:grid-cols-[250px_1fr] lg:grid-cols-[300px_1fr]">
          <div className="hidden md:block">
            <nav className="grid gap-2">
              <Link href="/admin/dashboard">
                <Button variant="ghost" className="w-full justify-start">
                  <Book className="mr-2 h-4 w-4" />
                  Tableau de bord
                </Button>
              </Link>
              <Link href="/admin/users">
                <Button variant="ghost" className="w-full justify-start">
                  <Users className="mr-2 h-4 w-4" />
                  Utilisateurs
                </Button>
              </Link>
              <Link href="/admin/content">
                <Button variant="ghost" className="w-full justify-start">
                  <FileText className="mr-2 h-4 w-4" />
                  Contenus
                </Button>
              </Link>
            </nav>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold tracking-tight">Tableau de bord administrateur</h1>
            </div>

            <DashboardStats stats={testData.stats} />

            <div className="grid gap-6 md:grid-cols-2">
              <ContentTypeChart contentsByType={testData.contentsByType} />
              <RecentActivities />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
