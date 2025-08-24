import "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      email: string
      username: string
      name?: string
      avatar?: string
      theme: string
    }
  }

  interface User {
    id: string
    email: string
    username: string
    name?: string
    avatar?: string
    theme: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    username: string
    avatar?: string
    theme: string
  }
}
