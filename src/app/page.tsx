import Link from "next/link";
import CreateQrForm from "@/components/CreateQrForm";
import { listQrCodes } from "@/lib/qrcodes";

export const dynamic = "force-dynamic";

export default async function Home() {
  const qrcodes = await listQrCodes();

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 px-4 py-16 dark:bg-black sm:px-6">
      <div className="flex w-full max-w-2xl flex-col gap-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            QR codes dynamiques
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Génère un QR code à imprimer une fois pour toutes. Tu pourras
            changer l&apos;URL de destination à tout moment, sans jamais
            avoir à réimprimer le sticker.
          </p>
        </div>

        <CreateQrForm />

        {qrcodes.length > 0 && (
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              QR codes existants
            </h2>
            <ul className="flex flex-col gap-2">
              {qrcodes.map((qr) => (
                <li key={qr.slug}>
                  <Link
                    href={`/qr/${qr.slug}`}
                    className="flex flex-col gap-0.5 rounded-xl border border-zinc-200 bg-white px-4 py-3 transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/30"
                  >
                    <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {qr.label || `QR code ${qr.slug}`}
                    </span>
                    <span className="truncate text-xs text-zinc-500 dark:text-zinc-500">
                      → {qr.targetUrl}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
