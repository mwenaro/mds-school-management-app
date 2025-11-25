import { clerkMiddleware } from "@clerk/nextjs/server";

// Minimal Clerk middleware for the App Router
export default clerkMiddleware();

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
