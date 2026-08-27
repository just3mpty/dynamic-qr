import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { getQrCode, getRedirectUrl } from "@/lib/qrcodes";
import { normalizeHexColor } from "@/lib/validate";

type Params = { params: Promise<{ slug: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { slug } = await params;
  const qrcode = await getQrCode(slug);
  if (!qrcode) {
    return NextResponse.json({ error: "QR code introuvable." }, { status: 404 });
  }

  const dark = normalizeHexColor(request.nextUrl.searchParams.get("dark"), "#111111");
  const light = normalizeHexColor(request.nextUrl.searchParams.get("light"), "#ffffff");

  const svg = await QRCode.toString(getRedirectUrl(slug), {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark, light },
  });

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "no-store",
    },
  });
}
