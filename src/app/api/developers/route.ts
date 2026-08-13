import { NextRequest, NextResponse } from "next/server";
import { listDevelopers } from "@/lib/queries/developers";
import { searchQuerySchema } from "@/lib/validation/search";
import { handleRouteError } from "@/lib/http";

export async function GET(req: NextRequest) {
  try {
    const parsed = searchQuerySchema.safeParse(req.nextUrl.searchParams.get("search") ?? undefined);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid search value." }, { status: 400 });
    }
    const developers = await listDevelopers(parsed.data);
    return NextResponse.json(developers);
  } catch (err) {
    return handleRouteError(err);
  }
}
