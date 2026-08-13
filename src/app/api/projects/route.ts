import { NextRequest, NextResponse } from "next/server";
import { listProjects } from "@/lib/queries/projects";
import { handleRouteError } from "@/lib/http";

export async function GET(req: NextRequest) {
  try {
    const search = req.nextUrl.searchParams.get("search") ?? undefined;
    const projects = await listProjects(search);
    return NextResponse.json(projects);
  } catch (err) {
    return handleRouteError(err);
  }
}
