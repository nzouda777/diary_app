import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { formatTimeAgo, getInitials, getActivityTypeLabel, getActivityTypeColor } from "@/lib/utils"
import testData from "@/lib/data.json"

export function RecentActivities() {
  // Utiliser les 5 premières activités des données de test
  const activities = testData.activities ? testData.activities.slice(0, 5) : []

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activités récentes</CardTitle>
        <CardDescription>Les dernières actions effectuées sur la plateforme</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-4">
              <Avatar className="h-9 w-9">
                <AvatarImage src={activity.user.image || "/placeholder.svg"} alt={activity.user.name || ""} />
                <AvatarFallback>{getInitials(activity.user.name || "")}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1">
                <div className="flex items-center">
                  <p className="font-medium">{activity.user.name}</p>
                  <span className="mx-2 text-gray-500">•</span>
                  <Badge className={getActivityTypeColor(activity.type)}>{getActivityTypeLabel(activity.type)}</Badge>
                </div>
                <p className="text-sm text-gray-500">{activity.details}</p>
                <p className="text-xs text-gray-400">{formatTimeAgo(activity.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
