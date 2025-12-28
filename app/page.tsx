import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { LogIn, UserPlus, Sparkles, LayoutDashboard } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full text-center space-y-12">
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-balance">
            Bienvenue sur <span className="text-primary">SmartEdu</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Votre assistant éducatif intelligent. Connectez-vous pour générer des examens, suivre vos progrès et jouer à
            School Akinator.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {/* Option Connexion */}
          <Card className="relative overflow-hidden group hover:shadow-xl transition-all border-primary/20">
            <CardHeader className="p-8">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <LogIn className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Se connecter</CardTitle>
              <CardDescription>Accédez à votre espace personnel et retrouvez vos documents.</CardDescription>
              <Button asChild className="mt-6 w-full py-6 text-lg" variant="default">
                <Link href="/login">Connexion</Link>
              </Button>
            </CardHeader>
          </Card>

          {/* Option Inscription */}
          <Card className="relative overflow-hidden group hover:shadow-xl transition-all border-secondary/20">
            <CardHeader className="p-8">
              <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <UserPlus className="w-6 h-6 text-secondary" />
              </div>
              <CardTitle className="text-2xl">Créer un compte</CardTitle>
              <CardDescription>Nouveau ici ? Rejoignez-nous pour commencer votre apprentissage.</CardDescription>
              <Button asChild className="mt-6 w-full py-6 text-lg" variant="secondary">
                <Link href="/register">Inscription</Link>
              </Button>
            </CardHeader>
          </Card>
        </div>

        <div className="pt-8 border-t border-border flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4" />
            <span>Tableau de bord IA</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>School Akinator</span>
          </div>
          <div className="flex items-center gap-2">
            <LogIn className="w-4 h-4" />
            <span>Accès sécurisé</span>
          </div>
        </div>
      </div>
    </div>
  )
}
