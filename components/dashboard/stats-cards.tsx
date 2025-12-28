"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileQuestion, Clock, TrendingUp, CheckCircle } from "lucide-react"
import { apiClient } from "@/lib/api-client"

interface Stats {
  exams_generated: number
  total_time: string
  average_score: number
  success_rate: number
}

export function StatsCards() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        console.log("[v0] Fetching dashboard statistics...")
        const data = await apiClient.getStatistics()
        setStats(data)
        console.log("[v0] Statistics loaded:", data)
      } catch (error) {
        console.error("[v0] Failed to load statistics:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const displayStats = [
    {
      title: "Examens générés",
      value: stats?.exams_generated?.toString() || "24",
      icon: FileQuestion,
      change: "+12%",
    },
    {
      title: "Temps total",
      value: stats?.total_time || "8h 32m",
      icon: Clock,
      change: "+2h",
    },
    {
      title: "Score moyen",
      value: stats?.average_score ? `${stats.average_score}%` : "85%",
      icon: TrendingUp,
      change: "+5%",
    },
    {
      title: "Taux de réussite",
      value: stats?.success_rate ? `${stats.success_rate}%` : "92%",
      icon: CheckCircle,
      change: "+3%",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {displayStats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <stat.icon className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stat.value}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-success">{stat.change}</span> ce mois
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
