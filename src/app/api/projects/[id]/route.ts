import { NextResponse } from "next/server";
import { getProjectDetail } from "@/lib/queries/projects";
import { handleRouteError } from "@/lib/http";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const detail = await getProjectDetail(id);
    if (!detail) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    return NextResponse.json(detail);
  } catch (err) {
    return handleRouteError(err);
  }
}
