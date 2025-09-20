import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const contentId = params.id
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: "Vous devez être connecté pour commenter" }, { status: 401 })
    }

    const userId = session.user.id
    const { text } = await req.json()

    if (!text || text.trim() === "") {
      return NextResponse.json({ error: "Le commentaire ne peut pas être vide" }, { status: 400 })
    }

    // Vérifier si le contenu existe
    const content = await prisma.content.findUnique({
      where: { id: contentId },
    })

    if (!content) {
      return NextResponse.json({ error: "Contenu non trouvé" }, { status: 404 })
    }

    // Créer le commentaire
    const comment = await prisma.comment.create({
      data: {
        text,
        userId,
        contentId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
          },
        },
      },
    })

    // Enregistrer l'activité
    await prisma.activity.create({
      data: {
        type: "COMMENT",
        details: "Ajout de commentaire",
        userId,
        contentId,
        ipAddress: req.headers.get("x-forwarded-for") || "unknown",
        userAgent: req.headers.get("user-agent") || "unknown",
      },
    })

    return NextResponse.json({
      message: "Commentaire ajouté avec succès",
      comment,
    })
  } catch (error) {
    console.error("Erreur lors de l'ajout du commentaire:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors de l'ajout du commentaire" }, { status: 500 })
  }
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const contentId = params.id
    const { searchParams } = new URL(req.url)
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const skip = (page - 1) * limit

    // Vérifier si le contenu existe
    const content = await prisma.content.findUnique({
      where: { id: contentId },
    })

    if (!content) {
      return NextResponse.json({ error: "Contenu non trouvé" }, { status: 404 })
    }

    // Récupérer les commentaires
    const comments = await prisma.comment.findMany({
      where: { contentId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    })

    // Compter le nombre total de commentaires
    const total = await prisma.comment.count({
      where: { contentId },
    })

    return NextResponse.json({
      comments,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit,
      },
    })
  } catch (error) {
    console.error("Erreur lors de la récupération des commentaires:", error)
    return NextResponse.json(
      { error: "Une erreur est survenue lors de la récupération des commentaires" },
      { status: 500 },
    )
  }
}
