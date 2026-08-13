import { NextResponse } from "next/server";
import { DbUnavailableError } from "@/lib/db/cognodb";

export function handleRouteError(err: unknown) {
  if (err instanceof DbUnavailableError) {
    console.error("database unavailable:", err.message);
    return NextResponse.json(
      { error: "Unable to reach the database. It may be temporarily unavailable, please try again." },
      { status: 503 }
    );
  }
  console.error(err);
  return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
}
