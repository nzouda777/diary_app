import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Book, Search } from "lucide-react"
import { ContentCard } from "@/components/social/content-card"
import testData from "@/lib/data.json"

export default function Explore() {
  // Filtrer les contenus publics par type
  const publicContents = testData.contents.filter((content) => !content.isPrivate)
  const journals = publicContents.filter((content) => content.type === "JOURNAL")
  const stories = publicContents.filter((content) => content.type === "STORY")
  const voices = publicContents.filter((content) => content.type === "VOICE")

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background px-6 py-3">
        <div className="container flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <Book className="h-6 w-6 text-rose-500" />
            <span>MonJournal</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost">Tableau de bord</Button>
            </Link>
            <Link href="/dashboard/new">
              <Button className="bg-rose-500 hover:bg-rose-600">Nouvelle entrée</Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1 py-6">
        <div className="container">
          <div className="mb-6 space-y-4">
            <h1 className="text-2xl font-bold tracking-tight">Explorer</h1>
            <div className="relative max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input type="search" placeholder="Rechercher des journaux, histoires..." className="pl-8" />
            </div>
          </div>
          <Tabs defaultValue="stories" className="space-y-6">
            <TabsList>
              <TabsTrigger value="stories">Histoires</TabsTrigger>
              <TabsTrigger value="journals">Journaux</TabsTrigger>
              <TabsTrigger value="voice">Notes vocales</TabsTrigger>
            </TabsList>
            <TabsContent value="stories" className="space-y-4">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {stories.map((story) => (
                  <ContentCard key={story.id} content={story} />
                ))}
              </div>
            </TabsContent>
            <TabsContent value="journals" className="space-y-4">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {journals.map((journal) => (
                  <ContentCard key={journal.id} content={journal} />
                ))}
              </div>
            </TabsContent>
            <TabsContent value="voice" className="space-y-4">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {voices.map((voice) => (
                  <ContentCard key={voice.id} content={voice} />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
