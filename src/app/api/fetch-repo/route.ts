import { NextRequest, NextResponse } from "next/server";
import { fetchRepo } from "@/lib/github";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "url is required" }, { status: 400 });
    }

    const repoTree = await fetchRepo(url.trim());
    return NextResponse.json(repoTree);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch repository";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
