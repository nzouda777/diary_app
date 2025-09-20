import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Accès non autorisé" }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const type = searchParams.get("type")
    const userId = searchParams.get("userId")
    const contentId = searchParams.get("contentId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const skip = (page - 1) * limit

    // Construire la requête
    const where: any = {}

    // Filtrer par type d'activité
    if (type) {
      where.type = type
    }

    // Filtrer par utilisateur
    if (userId) {
      where.userId = userId
    }

    // Filtrer par contenu
    if (contentId) {
      where.contentId = contentId
    }

    // Filtrer par plage de dates
    if (startDate || endDate) {
      where.createdAt = {}

      if (startDate) {
        where.createdAt.gte = new Date(startDate)
      }

      if (endDate) {
        where.createdAt.lte = new Date(endDate)
      }
    }

    // Récupérer les activités
    const activities = await prisma.activity.findMany({
      where,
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

    // Récupérer le nombre total pour la pagination
    const total = await prisma.activity.count({ where })

    return NextResponse.json({
      activities,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit,
      },
    })
  } catch (error) {
    console.error("Erreur lors de la récupération des activités:", error)
    return NextResponse.json(
      { error: "Une erreur est survenue lors de la récupération des activités" },
      { status: 500 },
    )
  }
}
