"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Book, ArrowLeft, Upload, Save } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Profile() {
  const [bio, setBio] = useState("Passionné d'écriture et de partage d'histoires.")

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background px-6 py-3">
        <div className="container flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <Book className="h-6 w-6 text-rose-500" />
            <span>MonJournal</span>
          </Link>
        </div>
      </header>
      <main className="flex-1 py-6">
        <div className="container max-w-4xl">
          <div className="mb-6 flex items-center">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="mr-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour
              </Button>
            </Link>
            <h1 className="text-2xl font-bold tracking-tight">Mon profil</h1>
          </div>
          <div className="grid gap-6 md:grid-cols-[250px_1fr]">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center space-y-4">
                  <div className="relative">
                    <Avatar className="h-32 w-32">
                      <AvatarImage src="/placeholder.svg?height=128&width=128" alt="@user" />
                      <AvatarFallback className="text-4xl">JD</AvatarFallback>
                    </Avatar>
                    <Button
                      variant="outline"
                      size="icon"
                      className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-background"
                    >
                      <Upload className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="text-center">
                    <h2 className="text-xl font-bold">Jean Dupont</h2>
                    <p className="text-sm text-gray-500">@jeandupont</p>
                  </div>
                  <div className="grid w-full grid-cols-2 gap-2 text-center">
                    <div className="rounded-lg bg-muted p-2">
                      <div className="text-lg font-bold">42</div>
                      <div className="text-xs text-gray-500">Publications</div>
                    </div>
                    <div className="rounded-lg bg-muted p-2">
                      <div className="text-lg font-bold">128</div>
                      <div className="text-xs text-gray-500">Abonnés</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="space-y-6">
              <Tabs defaultValue="info" className="w-full">
                <TabsList className="w-full">
                  <TabsTrigger value="info" className="flex-1">
                    Informations
                  </TabsTrigger>
                  <TabsTrigger value="security" className="flex-1">
                    Sécurité
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="info">
                  <Card>
                    <CardHeader>
                      <CardTitle>Informations personnelles</CardTitle>
                      <CardDescription>Mettez à jour vos informations personnelles</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="first-name">Prénom</Label>
                          <Input id="first-name" defaultValue="Jean" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="last-name">Nom</Label>
                          <Input id="last-name" defaultValue="Dupont" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="username">Nom d'utilisateur</Label>
                        <Input id="username" defaultValue="jeandupont" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" defaultValue="jean.dupont@example.com" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bio">Biographie</Label>
                        <Textarea
                          id="bio"
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          className="min-h-[100px]"
                        />
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button className="ml-auto bg-rose-500 hover:bg-rose-600">
                        <Save className="mr-2 h-4 w-4" />
                        Enregistrer
                      </Button>
                    </CardFooter>
                  </Card>
                </TabsContent>
                <TabsContent value="security">
                  <Card>
                    <CardHeader>
                      <CardTitle>Sécurité</CardTitle>
                      <CardDescription>Mettez à jour votre mot de passe</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="current-password">Mot de passe actuel</Label>
                        <Input id="current-password" type="password" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-password">Nouveau mot de passe</Label>
                        <Input id="new-password" type="password" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirmer le nouveau mot de passe</Label>
                        <Input id="confirm-password" type="password" />
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button className="ml-auto bg-rose-500 hover:bg-rose-600">
                        <Save className="mr-2 h-4 w-4" />
                        Mettre à jour
                      </Button>
                    </CardFooter>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
