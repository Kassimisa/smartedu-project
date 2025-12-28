import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { UploadZone } from "@/components/upload/upload-zone"
import { GenerationOptions } from "@/components/upload/generation-options"

export default function UploadPage() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Créer un Examen</h1>
          <p className="text-muted-foreground">Uploadez vos documents et configurez la génération</p>
        </div>

        <UploadZone />
        <GenerationOptions />
      </div>
    </DashboardLayout>
  )
}
