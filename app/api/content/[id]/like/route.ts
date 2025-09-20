import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const contentId = params.id
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: "Vous devez être connecté pour aimer du contenu" }, { status: 401 })
    }

    const userId = session.user.id

    // Vérifier si le contenu existe
    const content = await prisma.content.findUnique({
      where: { id: contentId },
    })

    if (!content) {
      return NextResponse.json({ error: "Contenu non trouvé" }, { status: 404 })
    }

    // Vérifier si l'utilisateur a déjà aimé ce contenu
    const existingLike = await prisma.like.findFirst({
      where: {
        contentId,
        userId,
      },
    })

    if (existingLike) {
      // Si l'utilisateur a déjà aimé, supprimer le like (toggle)
      await prisma.like.delete({
        where: { id: existingLike.id },
      })

      // Enregistrer l'activité
      await prisma.activity.create({
        data: {
          type: "LIKE",
          details: "Retrait de like",
          userId,
          contentId,
          ipAddress: req.headers.get("x-forwarded-for") || "unknown",
          userAgent: req.headers.get("user-agent") || "unknown",
        },
      })

      return NextResponse.json({
        message: "Like retiré avec succès",
        liked: false,
      })
    } else {
      // Sinon, ajouter un like
      await prisma.like.create({
        data: {
          userId,
          contentId,
        },
      })

      // Enregistrer l'activité
      await prisma.activity.create({
        data: {
          type: "LIKE",
          details: "Ajout de like",
          userId,
          contentId,
          ipAddress: req.headers.get("x-forwarded-for") || "unknown",
          userAgent: req.headers.get("user-agent") || "unknown",
        },
      })

      return NextResponse.json({
        message: "Contenu aimé avec succès",
        liked: true,
      })
    }
  } catch (error) {
    console.error("Erreur lors de l'ajout/retrait du like:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors de l'ajout/retrait du like" }, { status: 500 })
  }
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const contentId = params.id
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    // Vérifier si le contenu existe
    const content = await prisma.content.findUnique({
      where: { id: contentId },
    })

    if (!content) {
      return NextResponse.json({ error: "Contenu non trouvé" }, { status: 404 })
    }

    // Compter le nombre de likes
    const likesCount = await prisma.like.count({
      where: { contentId },
    })

    // Vérifier si l'utilisateur actuel a aimé ce contenu
    let userLiked = false
    if (userId) {
      const like = await prisma.like.findFirst({
        where: {
          contentId,
          userId,
        },
      })
      userLiked = !!like
    }

    return NextResponse.json({
      likesCount,
      userLiked,
    })
  } catch (error) {
    console.error("Erreur lors de la récupération des likes:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors de la récupération des likes" }, { status: 500 })
  }
}
