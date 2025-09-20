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

    // Statistiques générales
    const usersCount = await prisma.user.count()
    const contentsCount = await prisma.content.count()
    const commentsCount = await prisma.comment.count()
    const likesCount = await prisma.like.count()
    const sharesCount = await prisma.share.count()

    // Répartition des contenus par type
    const contentsByType = await prisma.content.groupBy({
      by: ["type"],
      _count: true,
    })

    // Utilisateurs récemment inscrits
    const recentUsers = await prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        image: true,
        createdAt: true,
      },
    })

    // Contenus récemment créés
    const recentContents = await prisma.content.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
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

    // Activités récentes
    const recentActivities = await prisma.activity.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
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

    // Statistiques des 7 derniers jours
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const newUsersLast7Days = await prisma.user.count({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
    })

    const newContentsLast7Days = await prisma.content.count({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
    })

    const newCommentsLast7Days = await prisma.comment.count({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
    })

    const newLikesLast7Days = await prisma.like.count({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
    })

    return NextResponse.json({
      stats: {
        users: usersCount,
        contents: contentsCount,
        comments: commentsCount,
        likes: likesCount,
        shares: sharesCount,
        newUsersLast7Days,
        newContentsLast7Days,
        newCommentsLast7Days,
        newLikesLast7Days,
      },
      contentsByType,
      recentUsers,
      recentContents,
      recentActivities,
    })
  } catch (error) {
    console.error("Erreur lors de la récupération des données du tableau de bord:", error)
    return NextResponse.json(
      { error: "Une erreur est survenue lors de la récupération des données du tableau de bord" },
      { status: 500 },
    )
  }
}
