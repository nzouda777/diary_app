import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import bcrypt from "bcryptjs"

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Accès non autorisé" }, { status: 403 })
    }

    const userId = params.id

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        image: true,
        bio: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            contents: true,
            comments: true,
            likes: true,
            shares: true,
            followers: true,
            following: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: "Utilisateur non trouvé" }, { status: 404 })
    }

    // Récupérer les activités récentes de l'utilisateur
    const activities = await prisma.activity.findMany({
      where: { userId },
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
    })

    return NextResponse.json({
      user,
      activities,
    })
  } catch (error) {
    console.error("Erreur lors de la récupération des détails de l'utilisateur:", error)
    return NextResponse.json(
      { error: "Une erreur est survenue lors de la récupération des détails de l'utilisateur" },
      { status: 500 },
    )
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Accès non autorisé" }, { status: 403 })
    }

    const userId = params.id
    const body = await req.json()
    const { name, username, email, bio, role, password } = body

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return NextResponse.json({ error: "Utilisateur non trouvé" }, { status: 404 })
    }

    // Vérifier si l'utilisateur est un SUPER_ADMIN (seul un SUPER_ADMIN peut modifier un autre SUPER_ADMIN)
    if (user.role === "SUPER_ADMIN" && session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Vous n'êtes pas autorisé à modifier un super administrateur" },
        { status: 403 },
      )
    }

    // Préparer les données à mettre à jour
    const updateData: any = {}

    if (name !== undefined) updateData.name = name
    if (username !== undefined) updateData.username = username
    if (email !== undefined) updateData.email = email
    if (bio !== undefined) updateData.bio = bio
    if (role !== undefined && session.user.role === "SUPER_ADMIN") updateData.role = role

    // Mettre à jour le mot de passe si fourni
    if (password) {
      updateData.password = await bcrypt.hash(password, 10)
    }

    // Mettre à jour l'utilisateur
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
      },
    })

    // Enregistrer l'activité
    await prisma.activity.create({
      data: {
        type: "UPDATE",
        details: "Modification de profil par administrateur",
        userId: session.user.id,
        ipAddress: req.headers.get("x-forwarded-for") || "unknown",
        userAgent: req.headers.get("user-agent") || "unknown",
      },
    })

    return NextResponse.json({
      message: "Utilisateur mis à jour avec succès",
      user: updatedUser,
    })
  } catch (error) {
    console.error("Erreur lors de la mise à jour de l'utilisateur:", error)
    return NextResponse.json(
      { error: "Une erreur est survenue lors de la mise à jour de l'utilisateur" },
      { status: 500 },
    )
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Accès non autorisé" }, { status: 403 })
    }

    const userId = params.id

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return NextResponse.json({ error: "Utilisateur non trouvé" }, { status: 404 })
    }

    // Vérifier si l'utilisateur est un SUPER_ADMIN (seul un SUPER_ADMIN peut supprimer un autre SUPER_ADMIN)
    if (user.role === "SUPER_ADMIN" && session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Vous n'êtes pas autorisé à supprimer un super administrateur" },
        { status: 403 },
      )
    }

    // Empêcher la suppression de son propre compte
    if (userId === session.user.id) {
      return NextResponse.json({ error: "Vous ne pouvez pas supprimer votre propre compte" }, { status: 400 })
    }

    // Enregistrer l'activité avant de supprimer l'utilisateur
    await prisma.activity.create({
      data: {
        type: "DELETE",
        details: `Suppression de l'utilisateur ${user.name || user.username || user.email}`,
        userId: session.user.id,
        ipAddress: req.headers.get("x-forwarded-for") || "unknown",
        userAgent: req.headers.get("user-agent") || "unknown",
      },
    })

    // Supprimer l'utilisateur (les relations seront supprimées en cascade)
    await prisma.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({
      message: "Utilisateur supprimé avec succès",
    })
  } catch (error) {
    console.error("Erreur lors de la suppression de l'utilisateur:", error)
    return NextResponse.json(
      { error: "Une erreur est survenue lors de la suppression de l'utilisateur" },
      { status: 500 },
    )
  }
}
