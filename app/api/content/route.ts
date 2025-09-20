import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { ContentType } from "@prisma/client"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: "Vous devez être connecté pour créer du contenu" }, { status: 401 })
    }

    const body = await req.json()
    const { title, content, audioUrl, type, isPrivate, tags } = body

    if (!title || !type) {
      return NextResponse.json({ error: "Le titre et le type sont obligatoires" }, { status: 400 })
    }

    // Vérifier le type de contenu
    if (!Object.values(ContentType).includes(type as ContentType)) {
      return NextResponse.json({ error: "Type de contenu invalide" }, { status: 400 })
    }

    // Créer le contenu
    const newContent = await prisma.content.create({
      data: {
        title,
        content,
        audioUrl,
        type: type as ContentType,
        isPrivate: isPrivate ?? true,
        userId: session.user.id,
      },
    })

    // Ajouter les tags si présents
    if (tags && Array.isArray(tags) && tags.length > 0) {
      for (const tagName of tags) {
        // Trouver ou créer le tag
        const tag = await prisma.tag.upsert({
          where: { name: tagName.toLowerCase() },
          update: {},
          create: { name: tagName.toLowerCase() },
        })

        // Associer le tag au contenu
        await prisma.$executeRaw`
          INSERT INTO "_ContentToTag" ("A", "B")
          VALUES (${newContent.id}, ${tag.id})
        `
      }
    }

    // Enregistrer l'activité
    await prisma.activity.create({
      data: {
        type: "CREATE",
        details: `Création de ${type.toLowerCase()}`,
        userId: session.user.id,
        contentId: newContent.id,
        ipAddress: req.headers.get("x-forwarded-for") || "unknown",
        userAgent: req.headers.get("user-agent") || "unknown",
      },
    })

    return NextResponse.json({ message: "Contenu créé avec succès", contentId: newContent.id }, { status: 201 })
  } catch (error) {
    console.error("Erreur lors de la création du contenu:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors de la création du contenu" }, { status: 500 })
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get("type")
    const userId = searchParams.get("userId")
    const isPrivate = searchParams.get("isPrivate")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const skip = (page - 1) * limit

    const session = await getServerSession(authOptions)
    const currentUserId = session?.user?.id

    // Construire la requête
    const where: any = {}

    // Filtrer par type
    if (type) {
      where.type = type
    }

    // Filtrer par utilisateur
    if (userId) {
      where.userId = userId
    }

    // Filtrer par visibilité
    if (isPrivate !== null) {
      const isPrivateBool = isPrivate === "true"

      // Si on demande du contenu privé, vérifier que l'utilisateur est connecté et est le propriétaire
      if (isPrivateBool) {
        if (!currentUserId || (userId && userId !== currentUserId)) {
          return NextResponse.json({ error: "Vous n'avez pas accès à ce contenu privé" }, { status: 403 })
        }
        where.isPrivate = true
        where.userId = currentUserId
      } else {
        // Contenu public
        where.isPrivate = false
      }
    } else if (currentUserId) {
      // Si l'utilisateur est connecté et qu'aucun filtre de visibilité n'est spécifié,
      // montrer le contenu public + son contenu privé
      where.OR = [{ isPrivate: false }, { isPrivate: true, userId: currentUserId }]
    } else {
      // Si l'utilisateur n'est pas connecté, montrer uniquement le contenu public
      where.isPrivate = false
    }

    // Récupérer le contenu
    const contents = await prisma.content.findMany({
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
        _count: {
          select: {
            likes: true,
            comments: true,
            shares: true,
          },
        },
        tags: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    })

    // Récupérer le nombre total pour la pagination
    const total = await prisma.content.count({ where })

    return NextResponse.json({
      contents,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit,
      },
    })
  } catch (error) {
    console.error("Erreur lors de la récupération du contenu:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors de la récupération du contenu" }, { status: 500 })
  }
}
