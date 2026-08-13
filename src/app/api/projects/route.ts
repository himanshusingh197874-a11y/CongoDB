import { NextRequest, NextResponse } from "next/server";
import { listProjects } from "@/lib/queries/projects";
import { searchQuerySchema } from "@/lib/validation/search";
import { handleRouteError } from "@/lib/http";

export async function GET(req: NextRequest) {
  try {
    const parsed = searchQuerySchema.safeParse(req.nextUrl.searchParams.get("search") ?? undefined);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid search value." }, { status: 400 });
    }
    const projects = await listProjects(parsed.data);
    return NextResponse.json(projects);
  } catch (err) {
    return handleRouteError(err);
  }
}
