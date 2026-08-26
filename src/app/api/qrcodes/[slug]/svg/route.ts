import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { getQrCode, getRedirectUrl } from "@/lib/qrcodes";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { slug } = await params;
  const qrcode = await getQrCode(slug);
  if (!qrcode) {
    return NextResponse.json({ error: "QR code introuvable." }, { status: 404 });
  }

  const svg = await QRCode.toString(getRedirectUrl(slug), {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: "#111111", light: "#ffffff" },
  });

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "no-store",
    },
  });
}
