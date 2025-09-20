import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const session = await getServerSession(authOptions)
    const currentUserId = session?.user?.id

    const content = await prisma.content.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
          },
        },
        comments: {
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
    })

    if (!content) {
      return NextResponse.json({ error: "Contenu non trouvé" }, { status: 404 })
    }

    // Vérifier si l'utilisateur a le droit de voir ce contenu
    if (content.isPrivate && (!currentUserId || content.userId !== currentUserId)) {
      return NextResponse.json({ error: "Vous n'avez pas accès à ce contenu" }, { status: 403 })
    }

    // Vérifier si l'utilisateur actuel a aimé ce contenu
    let userLiked = false
    if (currentUserId) {
      const like = await prisma.like.findFirst({
        where: {
          contentId: id,
          userId: currentUserId,
        },
      })
      userLiked = !!like
    }

    return NextResponse.json({
      ...content,
      userLiked,
    })
  } catch (error) {
    console.error("Erreur lors de la récupération du contenu:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors de la récupération du contenu" }, { status: 500 })
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: "Vous devez être connecté pour modifier du contenu" }, { status: 401 })
    }

    const content = await prisma.content.findUnique({
      where: { id },
    })

    if (!content) {
      return NextResponse.json({ error: "Contenu non trouvé" }, { status: 404 })
    }

    // Vérifier si l'utilisateur est le propriétaire ou un admin
    if (content.userId !== session.user.id && session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Vous n'êtes pas autorisé à modifier ce contenu" }, { status: 403 })
    }

    const body = await req.json()
    const { title, content: contentText, audioUrl, isPrivate, tags } = body

    // Mettre à jour le contenu
    const updatedContent = await prisma.content.update({
      where: { id },
      data: {
        title: title !== undefined ? title : undefined,
        content: contentText !== undefined ? contentText : undefined,
        audioUrl: audioUrl !== undefined ? audioUrl : undefined,
        isPrivate: isPrivate !== undefined ? isPrivate : undefined,
      },
    })

    // Mettre à jour les tags si présents
    if (tags && Array.isArray(tags)) {
      // Supprimer les associations existantes
      await prisma.$executeRaw`
        DELETE FROM "_ContentToTag"
        WHERE "A" = ${id}
      `

      // Ajouter les nouveaux tags
      for (const tagName of tags) {
        const tag = await prisma.tag.upsert({
          where: { name: tagName.toLowerCase() },
          update: {},
          create: { name: tagName.toLowerCase() },
        })

        await prisma.$executeRaw`
          INSERT INTO "_ContentToTag" ("A", "B")
          VALUES (${id}, ${tag.id})
        `
      }
    }

    // Enregistrer l'activité
    await prisma.activity.create({
      data: {
        type: "UPDATE",
        details: `Modification de ${content.type.toLowerCase()}`,
        userId: session.user.id,
        contentId: id,
        ipAddress: req.headers.get("x-forwarded-for") || "unknown",
        userAgent: req.headers.get("user-agent") || "unknown",
      },
    })

    return NextResponse.json({
      message: "Contenu mis à jour avec succès",
      contentId: updatedContent.id,
    })
  } catch (error) {
    console.error("Erreur lors de la modification du contenu:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors de la modification du contenu" }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: "Vous devez être connecté pour supprimer du contenu" }, { status: 401 })
    }

    const content = await prisma.content.findUnique({
      where: { id },
    })

    if (!content) {
      return NextResponse.json({ error: "Contenu non trouvé" }, { status: 404 })
    }

    // Vérifier si l'utilisateur est le propriétaire ou un admin
    if (content.userId !== session.user.id && session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Vous n'êtes pas autorisé à supprimer ce contenu" }, { status: 403 })
    }

    // Enregistrer l'activité avant de supprimer le contenu
    await prisma.activity.create({
      data: {
        type: "DELETE",
        details: `Suppression de ${content.type.toLowerCase()}`,
        userId: session.user.id,
        ipAddress: req.headers.get("x-forwarded-for") || "unknown",
        userAgent: req.headers.get("user-agent") || "unknown",
      },
    })

    // Supprimer le contenu (les relations seront supprimées en cascade)
    await prisma.content.delete({
      where: { id },
    })

    return NextResponse.json({
      message: "Contenu supprimé avec succès",
    })
  } catch (error) {
    console.error("Erreur lors de la suppression du contenu:", error)
    return NextResponse.json({ error: "Une erreur est survenue lors de la suppression du contenu" }, { status: 500 })
  }
}
