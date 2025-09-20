import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const contentId = params.id
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: "Vous devez être connecté pour partager du contenu" }, { status: 401 })
    }

    const userId = session.user.id
    const { platform } = await req.json()

    // Vérifier si le contenu existe
    const content = await prisma.content.findUnique({
      where: { id: contentId },
    })

    if (!content) {
      return NextResponse.json({ error: "Contenu non trouvé" }, { status: 404 })
    }

    // Vérifier si le contenu est public
    if (content.isPrivate) {
      return NextResponse.json({ error: "Vous ne pouvez pas partager du contenu privé" }, { status: 403 })
    }

    // Enregistrer le partage
    const share = await prisma.share.create({
      data: {
        platform,
        userId,
        contentId,
      },
    })

    // Enregistrer l'activité
    await prisma.activity.create({
      data: {
        type: "SHARE",
        details: `Partage sur ${platform || "plateforme externe"}`,
        userId,
        contentId,
        ipAddress: req.headers.get("x-forwarded-for") || "unknown",
        userAgent: req.headers.get("user-agent") || "unknown",
      },
    })

    return NextResponse.json({
      message: "Contenu partagé avec succès",
      shareId: share.id,
    })
  } catch (error) {
    console.error("Erreur lors du partage du contenu:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors du partage du contenu" }, { status: 500 })
  }
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const contentId = params.id

    // Vérifier si le contenu existe
    const content = await prisma.content.findUnique({
      where: { id: contentId },
    })

    if (!content) {
      return NextResponse.json({ error: "Contenu non trouvé" }, { status: 404 })
    }

    // Compter le nombre de partages
    const sharesCount = await prisma.share.count({
      where: { contentId },
    })

    // Récupérer les plateformes de partage
    const platforms = await prisma.share.groupBy({
      by: ["platform"],
      where: { contentId },
      _count: true,
    })

    return NextResponse.json({
      sharesCount,
      platforms,
    })
  } catch (error) {
    console.error("Erreur lors de la récupération des partages:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors de la récupération des partages" }, { status: 500 })
  }
}
