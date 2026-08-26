import { NextRequest, NextResponse } from "next/server";
import { createQrCode, listQrCodes } from "@/lib/qrcodes";
import { normalizeUrl } from "@/lib/validate";

export async function GET() {
  const qrcodes = await listQrCodes();
  return NextResponse.json({ qrcodes });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const label = typeof body?.label === "string" ? body.label.trim() : "";
  const rawUrl = typeof body?.targetUrl === "string" ? body.targetUrl : "";

  const targetUrl = normalizeUrl(rawUrl);
  if (!targetUrl) {
    return NextResponse.json(
      { error: "URL invalide. Utilise une URL http(s) valide." },
      { status: 400 }
    );
  }

  const qrcode = await createQrCode(label, targetUrl);
  return NextResponse.json({ qrcode }, { status: 201 });
}
