import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Upload, Play } from "lucide-react"

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Actions rapides</CardTitle>
        <CardDescription>Accédez rapidement aux fonctionnalités principales</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg" className="gap-2">
            <Link href="/upload">
              <Plus className="w-4 h-4" />
              Créer un examen
            </Link>
          </Button>
          <Button asChild variant="secondary" size="lg" className="gap-2">
            <Link href="/upload">
              <Upload className="w-4 h-4" />
              Upload un document
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="gap-2 bg-transparent">
            <Link href="/exam">
              <Play className="w-4 h-4" />
              Continuer un examen
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
