import { withAuth } from "next-auth/middleware"

export default withAuth(
  function middleware(req) {
    // Burada ek middleware logic'i ekleyebiliriz
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token
    },
  }
)

export const config = {
  matcher: [
    '/social/:path*',
    '/groups/:path*'
  ]
}
