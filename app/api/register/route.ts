import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { generateUsername } from "@/lib/utils"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, email, password } = body

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Veuillez remplir tous les champs obligatoires" }, { status: 400 })
    }

    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    })

    if (existingUser) {
      return NextResponse.json({ error: "Cet email est déjà utilisé" }, { status: 400 })
    }

    // Générer un nom d'utilisateur unique
    let username = generateUsername(name)
    const existingUsername = await prisma.user.findUnique({
      where: {
        username,
      },
    })

    if (existingUsername) {
      username = `${username}${Math.floor(Math.random() * 1000)}`
    }

    // Hacher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10)

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        name,
        email,
        username,
        password: hashedPassword,
      },
    })

    // Enregistrer l'activité
    await prisma.activity.create({
      data: {
        type: "CREATE",
        details: "Création de compte",
        userId: user.id,
        ipAddress: req.headers.get("x-forwarded-for") || "unknown",
        userAgent: req.headers.get("user-agent") || "unknown",
      },
    })

    return NextResponse.json({ message: "Utilisateur créé avec succès", userId: user.id }, { status: 201 })
  } catch (error) {
    console.error("Erreur lors de l'inscription:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors de l'inscription" }, { status: 500 })
  }
}
