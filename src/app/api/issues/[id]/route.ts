import { NextResponse } from "next/server";
import { getIssueDetail } from "@/lib/queries/issues";
import { handleRouteError } from "@/lib/http";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const detail = await getIssueDetail(id);
    if (!detail) return NextResponse.json({ error: "Issue not found." }, { status: 404 });
    return NextResponse.json(detail);
  } catch (err) {
    return handleRouteError(err);
  }
}
