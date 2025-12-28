import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, CheckCircle2, Clock } from "lucide-react"

const activities = [
  {
    id: 1,
    title: "Introduction à l'IA.pdf",
    status: "completed",
    date: "Il y a 2 heures",
    type: "PDF",
  },
  {
    id: 2,
    title: "Bases de données relationnelles.docx",
    status: "processing",
    date: "Il y a 5 heures",
    type: "Word",
  },
  {
    id: 3,
    title: "Algorithmique avancée.pptx",
    status: "completed",
    date: "Hier",
    type: "PowerPoint",
  },
  {
    id: 4,
    title: "Réseaux et sécurité.pdf",
    status: "completed",
    date: "Il y a 2 jours",
    type: "PDF",
  },
]

export function RecentActivity() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activités récentes</CardTitle>
        <CardDescription>Vos derniers documents uploadés et leur statut</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{activity.title}</p>
                  <p className="text-sm text-muted-foreground">{activity.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={activity.status === "completed" ? "default" : "secondary"}>
                  {activity.status === "completed" ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Terminé
                    </>
                  ) : (
                    <>
                      <Clock className="w-3 h-3 mr-1" />
                      En cours
                    </>
                  )}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
