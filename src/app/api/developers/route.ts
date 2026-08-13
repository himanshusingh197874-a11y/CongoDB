import { NextRequest, NextResponse } from "next/server";
import { listDevelopers } from "@/lib/queries/developers";
import { handleRouteError } from "@/lib/http";

export async function GET(req: NextRequest) {
  try {
    const search = req.nextUrl.searchParams.get("search") ?? undefined;
    const developers = await listDevelopers(search);
    return NextResponse.json(developers);
  } catch (err) {
    return handleRouteError(err);
  }
}
