"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/hooks/use-auth"
import Link from "next/link"
import { Sparkles, Users, Search } from "lucide-react"
import { characters } from "@/lib/akinator-data"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showDemoList, setShowDemoList] = useState(false) // État pour afficher la liste de démo
  const [searchTerm, setSearchTerm] = useState("")
  const { login, loginAsCharacter } = useAuth()
  const router = useRouter()

  const filteredCharacters = characters
    .filter((c) => c.full_name.toLowerCase().includes(searchTerm.toLowerCase()))
    .slice(0, 5)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      await login(email, password)
      router.push("/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion échouée")
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = (character: any) => {
    loginAsCharacter(character)
    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/20 via-background to-secondary/20 p-4">
      <Card className="w-full max-w-md shadow-2xl border-t-8 border-t-primary overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Sparkles className="w-24 h-24" />
        </div>
        <CardHeader className="space-y-3 pb-8 pt-10">
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-4 rounded-2xl">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
          </div>
          <CardTitle className="text-4xl font-black text-center tracking-tight">SmartEdu</CardTitle>
          <CardDescription className="text-center text-lg">
            Connectez-vous à votre compte ou rejoignez celui d'un profil Akinator
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!showDemoList ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{error}</div>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Connexion..." : "Se connecter"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full border-dashed bg-transparent"
                onClick={() => setShowDemoList(true)}
              >
                <Users className="w-4 h-4 mr-2" />
                Rejoindre le compte d'une personne (Démo)
              </Button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher une personne..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                {filteredCharacters.length > 0 ? (
                  filteredCharacters.map((char) => (
                    <Button
                      key={char.id}
                      variant="ghost"
                      className="w-full justify-start text-left hover:bg-primary/5"
                      onClick={() => handleDemoLogin(char)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                          {char.full_name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold">{char.full_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {char.role_etudiant === 1 ? "Étudiant" : "Enseignant"} • {char.id}
                          </div>
                        </div>
                      </div>
                    </Button>
                  ))
                ) : (
                  <div className="text-center py-4 text-muted-foreground text-sm">Aucun profil trouvé</div>
                )}
              </div>
              <Button variant="link" className="w-full text-xs" onClick={() => setShowDemoList(false)}>
                Retour à la connexion classique
              </Button>
            </div>
          )}
          <div className="mt-4 text-center text-sm">
            Pas encore de compte ?{" "}
            <Link href="/register" className="text-primary hover:underline">
              S'inscrire
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
