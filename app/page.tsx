import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-rose-600">MonJournal</div>
          <div className="space-x-2">
            <Button variant="outline" asChild>
              <Link href="/login">Se connecter</Link>
            </Button>
            <Button className="bg-rose-500 hover:bg-rose-600" asChild>
              <Link href="/register">S'inscrire</Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="py-20 bg-gradient-to-b from-white to-rose-50">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold mb-6 text-gray-900">Votre journal personnel, à votre façon</h1>
            <p className="text-xl mb-10 text-gray-600 max-w-3xl mx-auto">
              Écrivez, enregistrez et partagez vos pensées. MonJournal vous permet de capturer vos moments importants
              par écrit ou en audio.
            </p>
            <div className="flex justify-center space-x-4">
              <Button size="lg" className="bg-rose-500 hover:bg-rose-600" asChild>
                <Link href="/register">Commencer gratuitement</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/explore">Explorer</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold mb-12 text-center">Fonctionnalités</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-3 text-rose-600">Journal écrit</h3>
                <p className="text-gray-600">
                  Écrivez vos pensées, vos idées et vos expériences dans un journal numérique sécurisé et privé.
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-3 text-rose-600">Enregistrement vocal</h3>
                <p className="text-gray-600">
                  Capturez vos pensées à l'oral avec notre fonction d'enregistrement vocal intégrée.
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-3 text-rose-600">Partage social</h3>
                <p className="text-gray-600">
                  Partagez vos histoires avec vos amis ou gardez-les privées, c'est vous qui décidez.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-gray-100 py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2023 MonJournal. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  )
}
