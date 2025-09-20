export interface User {
  id: Number
  name: string | null
  username: string | null
  email: string | null
  image: string | null
  bio: string | null
  role: "USER" | "ADMIN" | "SUPER_ADMIN"
  createdAt: string
  updatedAt: string
  followers?: number
  following?: number
  contentCount?: number
}

export interface Content {
  id: string
  title: string
  content: string | null
  audioUrl: string | null
  type: "JOURNAL" | "STORY" | "VOICE"
  isPrivate: boolean
  createdAt: string
  updatedAt: string
  userId: string
  user: {
    id: string
    name: string | null
    username: string | null
    image: string | null
  }
  likesCount: number
  commentsCount: number
  sharesCount: number
  tags: string[]
}

export interface Comment {
  id: string
  text: string
  createdAt: string
  updatedAt: string
  userId: string
  contentId: string
  user: {
    id: string
    name: string | null
    username: string | null
    image: string | null
  }
}

export interface Stats {
  users: number
  contents: number
  comments: number
  likes: number
  shares: number
  newUsersLast7Days: number
  newContentsLast7Days: number
  newCommentsLast7Days: number
  newLikesLast7Days: number
}

export interface ContentTypeCount {
  type: "JOURNAL" | "STORY" | "VOICE"
  _count: number
}
