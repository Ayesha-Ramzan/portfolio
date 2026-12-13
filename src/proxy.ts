import { NextResponse, type NextRequest } from "next/server";
import { projectsInOrder } from "@/data/profile";

const slugs = new Set(projectsInOrder.map(({ slug }) => slug));

export function proxy(request: NextRequest) {
  const segment = request.nextUrl.pathname.split("/")[2];
  try {
    if (slugs.has(decodeURIComponent(segment))) return NextResponse.next();
  } catch {
    // Malformed URL encoding is handled as a missing project.
  }
  // Resolve missing projects before the prerendered shell starts streaming.
  return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
}

// Project screenshots and videos are also served under /projects/.
export const config = { matcher: "/projects/:slug([^.]+)" };
