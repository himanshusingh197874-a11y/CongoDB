import { NextResponse } from "next/server";
import { getDashboardStats } from "@/lib/queries/stats";
import { handleRouteError } from "@/lib/http";

export async function GET() {
  try {
    const stats = await getDashboardStats();
    return NextResponse.json(stats);
  } catch (err) {
    return handleRouteError(err);
  }
}
