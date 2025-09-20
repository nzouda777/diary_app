import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { ContentTypeCount } from "@/lib/types"

interface ContentTypeChartProps {
  contentsByType: ContentTypeCount[]
}

export function ContentTypeChart({ contentsByType }: ContentTypeChartProps) {
  // Calculer le total
  const total = contentsByType.reduce((acc, item) => acc + item._count, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Répartition des types de contenu</CardTitle>
        <CardDescription>Distribution des différents types de contenu sur la plateforme</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {contentsByType.map((item) => {
            const percentage = Math.round((item._count / total) * 100)
            const type = item.type === "JOURNAL" ? "Journal" : item.type === "STORY" ? "Histoire" : "Audio"
            const color =
              item.type === "JOURNAL" ? "bg-rose-500" : item.type === "STORY" ? "bg-blue-500" : "bg-amber-500"

            return (
              <div key={item.type} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{type}</span>
                  <span className="font-medium">
                    {item._count} ({percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full ${color}`} style={{ width: `${percentage}%` }}></div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
