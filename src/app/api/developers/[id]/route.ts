import { NextResponse } from "next/server";
import { getDeveloperDetail } from "@/lib/queries/developers";
import { handleRouteError } from "@/lib/http";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const detail = await getDeveloperDetail(id);
    if (!detail) return NextResponse.json({ error: "Developer not found." }, { status: 404 });
    return NextResponse.json(detail);
  } catch (err) {
    return handleRouteError(err);
  }
}
