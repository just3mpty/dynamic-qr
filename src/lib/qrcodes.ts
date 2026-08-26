import { customAlphabet } from "nanoid";
import { getPool, withSchema } from "./db";

const generateSlug = customAlphabet(
  "23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ",
  8
);

export type QrCode = {
  id: number;
  slug: string;
  label: string;
  targetUrl: string;
  createdAt: string;
  updatedAt: string;
};

function mapRow(row: {
  id: number;
  slug: string;
  label: string;
  target_url: string;
  created_at: string;
  updated_at: string;
}): QrCode {
  return {
    id: row.id,
    slug: row.slug,
    label: row.label,
    targetUrl: row.target_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
}

export function getRedirectUrl(slug: string): string {
  return `${getBaseUrl()}/r/${slug}`;
}

export async function listQrCodes(): Promise<QrCode[]> {
  return withSchema(async () => {
    const { rows } = await getPool().query(
      "SELECT * FROM qrcodes ORDER BY created_at DESC"
    );
    return rows.map(mapRow);
  });
}

export async function getQrCode(slug: string): Promise<QrCode | null> {
  return withSchema(async () => {
    const { rows } = await getPool().query(
      "SELECT * FROM qrcodes WHERE slug = $1",
      [slug]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  });
}

export async function createQrCode(
  label: string,
  targetUrl: string
): Promise<QrCode> {
  return withSchema(async () => {
    const pool = getPool();
    for (let attempt = 0; attempt < 5; attempt++) {
      const slug = generateSlug();
      try {
        const { rows } = await pool.query(
          `INSERT INTO qrcodes (slug, label, target_url) VALUES ($1, $2, $3) RETURNING *`,
          [slug, label, targetUrl]
        );
        return mapRow(rows[0]);
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code;
        if (code === "23505") continue; // slug collision, retry
        throw err;
      }
    }
    throw new Error("Impossible de générer un identifiant unique, réessaie.");
  });
}

export async function updateQrCodeTarget(
  slug: string,
  targetUrl: string
): Promise<QrCode | null> {
  return withSchema(async () => {
    const { rows } = await getPool().query(
      `UPDATE qrcodes SET target_url = $2, updated_at = now() WHERE slug = $1 RETURNING *`,
      [slug, targetUrl]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  });
}
