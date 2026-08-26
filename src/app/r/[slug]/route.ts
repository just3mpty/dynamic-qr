import { NextRequest, NextResponse } from "next/server";
import { getQrCode } from "@/lib/qrcodes";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { slug } = await params;
  const qrcode = await getQrCode(slug);

  if (!qrcode) {
    return NextResponse.json({ error: "Ce QR code n'existe pas." }, { status: 404 });
  }

  return NextResponse.redirect(qrcode.targetUrl, { status: 302 });
}
