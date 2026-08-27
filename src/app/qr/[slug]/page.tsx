import Link from "next/link";
import { notFound } from "next/navigation";
import QrEditor from "@/components/QrEditor";
import { getQrCode, getRedirectUrl } from "@/lib/qrcodes";

export const dynamic = "force-dynamic";

export default async function QrCodePage(props: PageProps<"/qr/[slug]">) {
  const { slug } = await props.params;
  const qrcode = await getQrCode(slug);

  if (!qrcode) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 px-4 py-16 dark:bg-black sm:px-6">
      <div className="flex w-full max-w-3xl flex-col gap-6">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200"
        >
          ← Tous les QR codes
        </Link>

        <QrEditor
          slug={qrcode.slug}
          label={qrcode.label}
          initialTargetUrl={qrcode.targetUrl}
          redirectUrl={getRedirectUrl(qrcode.slug)}
        />
      </div>
    </div>
  );
}
