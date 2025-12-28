"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Timer, CheckCircle2 } from "lucide-react"
import Link from "next/link"

const examQuestions = [
  {
    id: 1,
    type: "qcm",
    question: "Qu'est-ce que l'apprentissage supervisé en IA ?",
    options: [
      "Une méthode où l'IA apprend sans données étiquetées",
      "Une méthode où l'IA apprend à partir de données étiquetées",
      "Une méthode où l'IA n'apprend jamais",
      "Une méthode où l'IA enseigne aux humains",
    ],
  },
  {
    id: 2,
    type: "qcm",
    question: "Quel est le rôle d'un réseau de neurones ?",
    options: [
      "Stocker des données uniquement",
      "Modéliser des fonctions complexes pour résoudre des problèmes",
      "Créer des graphiques",
      "Compiler du code",
    ],
  },
  {
    id: 3,
    type: "open",
    question:
      "Expliquez brièvement la différence entre l'intelligence artificielle faible et l'intelligence artificielle forte.",
  },
]

export function ExamInterface() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [isComplete, setIsComplete] = useState(false)
  const [timeLeft, setTimeLeft] = useState(1800) // 30 minutes en secondes

  const progress = ((currentQuestion + 1) / examQuestions.length) * 100
  const question = examQuestions[currentQuestion]

  const handleNext = () => {
    if (currentQuestion < examQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      setIsComplete(true)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (isComplete) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-success/10 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-success" />
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-2">Examen terminé !</h2>
              <p className="text-muted-foreground">
                Vous avez répondu à toutes les questions. Vos réponses ont été enregistrées.
              </p>
            </div>
            <div className="space-y-3">
              <Button asChild className="w-full">
                <Link href="/dashboard">Retour au Dashboard</Link>
              </Button>
              <Button asChild variant="outline" className="w-full bg-transparent">
                <Link href="/exam">Nouveau examen</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl font-bold">Introduction à l'IA</h1>
              <p className="text-sm text-muted-foreground">
                Question {currentQuestion + 1} / {examQuestions.length}
              </p>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Timer className="w-5 h-5" />
              <span className="font-mono font-semibold">{formatTime(timeLeft)}</span>
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </header>

      {/* Question */}
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <CardContent className="pt-6 space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-6 text-balance">{question.question}</h2>

              {question.type === "qcm" && question.options && (
                <RadioGroup
                  value={answers[question.id]}
                  onValueChange={(value) => setAnswers((prev) => ({ ...prev, [question.id]: value }))}
                  className="space-y-3"
                >
                  {question.options.map((option, index) => (
                    <div
                      key={index}
                      className="flex items-start space-x-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <RadioGroupItem value={option} id={`option-${index}`} className="mt-0.5" />
                      <Label
                        htmlFor={`option-${index}`}
                        className="flex-1 cursor-pointer font-normal text-base leading-relaxed"
                      >
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}

              {question.type === "open" && (
                <Textarea
                  placeholder="Écrivez votre réponse ici..."
                  value={answers[question.id] || ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))}
                  className="min-h-[200px] text-base"
                />
              )}
            </div>

            <div className="flex items-center justify-between pt-4">
              <Button variant="outline" onClick={handlePrevious} disabled={currentQuestion === 0}>
                Précédent
              </Button>
              <Button onClick={handleNext}>
                {currentQuestion === examQuestions.length - 1 ? "Terminer" : "Suivant"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
