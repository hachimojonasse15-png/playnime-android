import { createServerFn } from "@tanstack/react-start";

const TMDB_API = "https://api.themoviedb.org/3";
const TMDB_KEY = "8265bd1679663a7ea12ac168da84d2e8";
const TMDB_IMAGE = "https://image.tmdb.org/t/p/w500";

type AniZipMapping = {
  mappings?: { themoviedb_id?: string | number | null };
};

type TmdbImages = {
  logos?: { file_path?: string; iso_639_1?: string | null }[];
};

function pickEnglishLogo(logos: TmdbImages["logos"]) {
  if (!Array.isArray(logos) || logos.length === 0) return null;
  const english = logos.find((logo) => logo.iso_639_1 === "en" && logo.file_path);
  const neutral = logos.find((logo) => !logo.iso_639_1 && logo.file_path);
  const chosen = english ?? neutral;
  return chosen?.file_path ? `${TMDB_IMAGE}${chosen.file_path}` : null;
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

    const imagesResponse = await fetch(
      `${TMDB_API}/tv/${tmdbId}/images?api_key=${TMDB_KEY}&include_image_language=en,null`,
    );
    if (!imagesResponse.ok) return null;
    const images = (await imagesResponse.json()) as TmdbImages;
    return pickEnglishLogo(images.logos);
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
