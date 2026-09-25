import { createServerFn } from "@tanstack/react-start";

type AniZipMapping = {
  mappings?: { themoviedb_id?: string | number | null };
};

function findFirstEnglishLogo(html: string) {
  const matches = html.matchAll(
    /https:\/\/(?:image|media)\.themoviedb\.org\/t\/p\/(?:original|w500)\/([a-zA-Z0-9]+\.png)/g,
  );
  const first = matches.next().value?.[1];
  return first ? `https://image.tmdb.org/t/p/original/${first}` : null;
}

async function findLogo(anilistId: number) {
  try {
    const mappingResponse = await fetch(
      `https://api.ani.zip/mappings?anilist_id=${anilistId}`,
    );
    if (!mappingResponse.ok) return null;
    const mapping = (await mappingResponse.json()) as AniZipMapping;
    const tmdbId = mapping.mappings?.themoviedb_id;
    if (!tmdbId) return null;

    const galleryResponse = await fetch(
      `https://www.themoviedb.org/tv/${tmdbId}/images/logos?image_language=en`,
      { headers: { "User-Agent": "Mozilla/5.0 (compatible; PlayNime/1.0)" } },
    );
    if (!galleryResponse.ok) return null;
    return findFirstEnglishLogo(await galleryResponse.text());
  } catch {
    return null;
  }
}

export const getEnglishAnimeLogos = createServerFn({ method: "POST" })
  .inputValidator((input: { ids: number[] }) => ({
    ids: input.ids
      .filter((id) => Number.isInteger(id) && id > 0)
      .slice(0, 30),
  }))
  .handler(async ({ data }) => {
    const entries = await Promise.all(
      data.ids.map(async (id) => [id, await findLogo(id)] as const),
    );
    return Object.fromEntries(entries.filter((entry) => Boolean(entry[1]))) as Record<
      string,
      string
    >;
  });