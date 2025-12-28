"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Loader2, Sparkles } from "lucide-react"
import { apiClient } from "@/lib/api-client"

export function GenerationOptions() {
  const [level, setLevel] = useState("moyen")
  const [questionTypes, setQuestionTypes] = useState({
    qcm: true,
    ouvertes: false,
    code: false,
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [progressText, setProgressText] = useState("")
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleGenerate = async () => {
    setIsGenerating(true)
    setProgress(0)
    setError(null)

    const steps = [
      { progress: 20, text: "Extraction du texte..." },
      { progress: 50, text: "Analyse du contenu..." },
      { progress: 75, text: "Génération des questions..." },
      { progress: 100, text: "Finalisation..." },
    ]

    let currentStep = 0
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setProgress(steps[currentStep].progress)
        setProgressText(steps[currentStep].text)
        currentStep++
      }
    }, 1500)

    try {
      console.log("[v0] Starting exam generation...")

      // Get selected question types
      const selectedTypes = Object.entries(questionTypes)
        .filter(([_, selected]) => selected)
        .map(([type]) => type)

      // Call API to generate exam
      const response = await apiClient.generateExam({
        document_id: "latest", // Using latest uploaded document
        num_questions: 10,
        difficulty: level,
        question_types: selectedTypes,
      })

      console.log("[v0] Exam generated successfully:", response)

      clearInterval(interval)
      setProgress(100)

      setTimeout(() => {
        router.push(`/exam?id=${response.id}`)
      }, 500)
    } catch (err) {
      console.error("[v0] Exam generation failed:", err)
      clearInterval(interval)
      setError(err instanceof Error ? err.message : "Generation failed")
      setIsGenerating(false)
      setProgress(0)
      setProgressText("")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Options de génération</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Niveau */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Niveau de difficulté</Label>
          <RadioGroup value={level} onValueChange={setLevel}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="facile" id="facile" />
              <Label htmlFor="facile" className="font-normal cursor-pointer">
                Facile
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="moyen" id="moyen" />
              <Label htmlFor="moyen" className="font-normal cursor-pointer">
                Moyen
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="avance" id="avance" />
              <Label htmlFor="avance" className="font-normal cursor-pointer">
                Avancé
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Type de questions */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Type de questions</Label>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="qcm"
                checked={questionTypes.qcm}
                onCheckedChange={(checked) => setQuestionTypes((prev) => ({ ...prev, qcm: checked as boolean }))}
              />
              <Label htmlFor="qcm" className="font-normal cursor-pointer">
                Questions à choix multiples (QCM)
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="ouvertes"
                checked={questionTypes.ouvertes}
                onCheckedChange={(checked) => setQuestionTypes((prev) => ({ ...prev, ouvertes: checked as boolean }))}
              />
              <Label htmlFor="ouvertes" className="font-normal cursor-pointer">
                Questions ouvertes
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="code"
                checked={questionTypes.code}
                onCheckedChange={(checked) => setQuestionTypes((prev) => ({ ...prev, code: checked as boolean }))}
              />
              <Label htmlFor="code" className="font-normal cursor-pointer">
                Exercices de code (Python)
              </Label>
            </div>
          </div>
        </div>

        {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{error}</div>}

        {/* Progression */}
        {isGenerating && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{progressText}</span>
              <span className="font-semibold">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        {/* Bouton génération */}
        <Button onClick={handleGenerate} disabled={isGenerating} size="lg" className="w-full gap-2">
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Génération en cours...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Générer l'examen
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
