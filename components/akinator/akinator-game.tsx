"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Sparkles, ThumbsUp, ThumbsDown, HelpCircle, CheckCircle2, XCircle } from "lucide-react"
import Link from "next/link"
import { characters, gameQuestions, type Character } from "@/lib/akinator-data"

export function AkinatorGame() {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0)
  const [filteredCharacters, setFilteredCharacters] = useState<Character[]>(characters)
  const [isComplete, setIsComplete] = useState(false)
  const [foundCharacter, setFoundCharacter] = useState<Character | null>(null)

  const handleAnswer = (answer: string) => {
    const question = gameQuestions[currentQuestionIdx]
    const questionId = question.id as keyof Character
    const targetValue = question.value

    const isYes = answer === "Oui" || answer === "Probablement"
    const isNo = answer === "Non" || answer === "Probablement pas"

    let nextFiltered = [...filteredCharacters]

    if (answer !== "Je ne sais pas") {
      if (isYes) {
        const results = filteredCharacters.filter((c) => c[questionId] === targetValue)
        if (results.length > 0) nextFiltered = results
      } else if (isNo) {
        const results = filteredCharacters.filter((c) => c[questionId] !== targetValue)
        if (results.length > 0) nextFiltered = results
      }
    }

    if (nextFiltered.length === 1 || currentQuestionIdx >= gameQuestions.length - 1) {
      setFoundCharacter(nextFiltered[0] || null)
      setIsComplete(true)
    } else {
      setFilteredCharacters(nextFiltered)
      setCurrentQuestionIdx(currentQuestionIdx + 1)
    }
  }

  const certainty = Math.min(
    95,
    Math.round(((characters.length - filteredCharacters.length) / characters.length) * 100) + 15,
  )

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-chart-5/20 via-background to-accent/20 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-6">
            <div className="relative">
              <div className="absolute inset-0 animate-pulse">
                <Sparkles className="w-full h-full text-chart-5 opacity-20" />
              </div>
              <div className="w-32 h-32 mx-auto rounded-full bg-chart-5/10 flex items-center justify-center border-4 border-chart-5">
                <Sparkles className="w-12 h-12 text-chart-5" />
              </div>
            </div>

            <div>
              <h2 className="text-3xl font-bold mb-2 text-chart-5">J'ai trouvé !</h2>
              <p className="text-xl font-semibold mb-2">{foundCharacter?.full_name || "Je ne sais pas..."}</p>
              {foundCharacter && (
                <p className="text-muted-foreground">
                  {foundCharacter.role_enseignant === 1 ? "Enseignant(e)" : "Étudiant(e)"}
                  <br />
                  {foundCharacter.branche_IA === 1
                    ? "Filière IA"
                    : foundCharacter.branche_ROC === 1
                      ? "Filière ROC"
                      : foundCharacter.branche_GI === 1
                        ? "Filière GI"
                        : foundCharacter.branche_IRSI === 1
                          ? "Filière IRSI"
                          : "Filière AUTRE"}
                </p>
              )}
            </div>

            <div className="bg-chart-5/10 rounded-lg p-4">
              <p className="text-sm font-semibold text-chart-5 mb-2">Certitude : {certainty}%</p>
              <Progress value={certainty} className="h-2" />
            </div>

            <div className="space-y-3">
              <Button onClick={() => window.location.reload()} className="w-full bg-chart-5 hover:bg-chart-5/90">
                <Sparkles className="w-4 h-4 mr-2" />
                Rejouer
              </Button>
              <Button asChild variant="outline" className="w-full bg-transparent">
                <Link href="/dashboard">Retour au Dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-chart-5/20 via-background to-accent/20">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="w-8 h-8 text-chart-5" />
              <h1 className="text-3xl font-bold text-chart-5">School Akinator</h1>
            </div>
            <p className="text-muted-foreground">Pensez à une personne de votre école, je vais essayer de deviner !</p>
          </div>

          {/* Certitude */}
          <Card className="bg-gradient-to-r from-chart-5/5 to-accent/5 border-chart-5/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-muted-foreground">Niveau de certitude</span>
                <span className="text-lg font-bold text-chart-5">{certainty}%</span>
              </div>
              <Progress value={certainty} className="h-3" />
            </CardContent>
          </Card>

          {/* Question */}
          <Card className="border-2">
            <CardContent className="pt-6 space-y-6">
              {/* Avatar du personnage */}
              <div className="flex justify-center">
                <div className="w-24 h-24 rounded-full bg-chart-5/10 flex items-center justify-center border-4 border-chart-5/20">
                  <span className="text-4xl">🤖</span>
                </div>
              </div>

              {/* Bulle de dialogue */}
              <div className="relative bg-muted rounded-2xl p-6">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-muted rotate-45" />
                <p className="text-xl font-semibold text-center text-balance relative z-10">
                  {gameQuestions[currentQuestionIdx].label}
                </p>
              </div>

              {/* Boutons de réponse */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: "Oui", icon: CheckCircle2, variant: "default" as const },
                  { label: "Non", icon: XCircle, variant: "secondary" as const },
                  { label: "Je ne sais pas", icon: HelpCircle, variant: "outline" as const },
                  { label: "Probablement", icon: ThumbsUp, variant: "outline" as const },
                  { label: "Probablement pas", icon: ThumbsDown, variant: "outline" as const },
                ].map((answer, index) => {
                  const Icon = answer.icon
                  return (
                    <Button
                      key={index}
                      variant={answer.variant}
                      size="lg"
                      onClick={() => handleAnswer(answer.label)}
                      className="h-auto py-4 gap-2"
                    >
                      <Icon className="w-5 h-5" />
                      {answer.label}
                    </Button>
                  )
                })}
              </div>

              {/* Indicateur de progression */}
              <div className="text-center text-sm text-muted-foreground">
                Question {currentQuestionIdx + 1} / {gameQuestions.length}
              </div>
            </CardContent>
          </Card>

          {/* Bouton retour */}
          <div className="text-center">
            <Button asChild variant="ghost">
              <Link href="/dashboard">← Retour au Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
