import { NextRequest, NextResponse } from "next/server";
import { getQrCode, updateQrCodeTarget } from "@/lib/qrcodes";
import { normalizeUrl } from "@/lib/validate";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { slug } = await params;
  const qrcode = await getQrCode(slug);
  if (!qrcode) {
    return NextResponse.json({ error: "QR code introuvable." }, { status: 404 });
  }
  return NextResponse.json({ qrcode });
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { slug } = await params;
  const body = await request.json().catch(() => null);
  const rawUrl = typeof body?.targetUrl === "string" ? body.targetUrl : "";

  const targetUrl = normalizeUrl(rawUrl);
  if (!targetUrl) {
    return NextResponse.json(
      { error: "URL invalide. Utilise une URL http(s) valide." },
      { status: 400 }
    );
  }

  const qrcode = await updateQrCodeTarget(slug, targetUrl);
  if (!qrcode) {
    return NextResponse.json({ error: "QR code introuvable." }, { status: 404 });
  }
  return NextResponse.json({ qrcode });
}
