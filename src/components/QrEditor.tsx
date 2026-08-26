"use client";

import { useState } from "react";

type Props = {
  slug: string;
  label: string;
  initialTargetUrl: string;
  redirectUrl: string;
};

type Status = "idle" | "saving" | "saved" | "error";

export default function QrEditor({ slug, label, initialTargetUrl, redirectUrl }: Props) {
  const [targetUrl, setTargetUrl] = useState(initialTargetUrl);
  const [savedUrl, setSavedUrl] = useState(initialTargetUrl);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [previewVersion, setPreviewVersion] = useState(0);

  const isDirty = targetUrl !== savedUrl;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setError(null);
    try {
      const res = await fetch(`/api/qrcodes/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(data.error || "Une erreur est survenue.");
        return;
      }
      setSavedUrl(data.qrcode.targetUrl);
      setTargetUrl(data.qrcode.targetUrl);
      setStatus("saved");
      setPreviewVersion((v) => v + 1);
    } catch {
      setStatus("error");
      setError("Impossible de contacter le serveur.");
    }
  }

  async function handleDownload() {
    const res = await fetch(`/api/qrcodes/${slug}/svg`);
    const svgText = await res.text();
    const blob = new Blob([svgText], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qrcode-${slug}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex w-full flex-col gap-8 sm:flex-row">
      <div className="flex flex-1 flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {label || "QR code"}
          </h2>
          <p className="mt-1 break-all text-xs text-zinc-500 dark:text-zinc-500">
            Adresse imprimée sur le sticker : <span className="font-mono">{redirectUrl}</span>
          </p>
        </div>

        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <label htmlFor="targetUrl" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            URL de destination
          </label>
          <input
            id="targetUrl"
            type="text"
            value={targetUrl}
            onChange={(e) => {
              setTargetUrl(e.target.value);
              setStatus("idle");
            }}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-950"
          />

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={!isDirty || status === "saving"}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "saving" ? "Enregistrement…" : "Mettre à jour l'URL"}
          </button>

          {status === "saved" && !isDirty && (
            <p className="text-sm text-emerald-600 dark:text-emerald-400">
              L&apos;URL de destination a été mise à jour. Le QR code reste identique.
            </p>
          )}
        </form>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex aspect-square w-full max-w-[260px] items-center justify-center rounded-xl bg-white p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={previewVersion}
            src={`/api/qrcodes/${slug}/svg`}
            alt={`QR code vers ${redirectUrl}`}
            className="h-full w-full"
          />
        </div>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center justify-center rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          Télécharger en SVG
        </button>
        <p className="text-center text-xs text-zinc-500 dark:text-zinc-500">
          Ce fichier ne change jamais, même quand tu modifies l&apos;URL de destination.
        </p>
      </div>
    </div>
  );
}
