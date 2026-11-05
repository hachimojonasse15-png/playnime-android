import { createFileRoute } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getEnglishAnimeLogos } from "@/lib/anime-logos.functions";
import { BottomNavigation } from "@/components/BottomNavigation";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Browse Anime — PlayNime" },
      {
        name: "description",
        content: "Browse current Japanese anime with official English titles on PlayNime.",
      },
      { property: "og:title", content: "Browse Anime — PlayNime" },
      {
        property: "og:description",
        content: "Browse current Japanese anime with official English titles on PlayNime.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BrowsePage,
});

const ANILIST_URL = "https://graphql.anilist.co";
const SORTS = {
  popular: ["POPULARITY_DESC"],
  new: ["START_DATE_DESC", "POPULARITY_DESC"],
} as const;

const blockedTerms = [
  "chibi",
  "chibbi",
  "recap",
  "summary",
  "digest",
  "picture drama",
  "music video",
  "promotional video",
  "commercial",
  "kids",
  "children",
  "cartoon",
  "crayon shin chan",
  "doraemon",
  "anpanman",
  "sazae san",
  "maruko chan",
  "pokemon",
  "pocket monsters",
  "precure",
  "pretty cure",
  "beyblade",
  "hamtaro",
  "tamagotchi",
  "yokai watch",
  "yo kai watch",
  "bananya",
  "ojamajo",
];

const blockedGenres = ["ecchi", "hentai", "erotica"];
const blockedTags = [
  "chibi",
  "kids",
  "children",
  "educational",
  "advertisement",
  "recap",
  "summary",
];

type BrowseTab = "year" | "airing";
type SortMode = keyof typeof SORTS;

type Anime = {
  id: number;
  idMal?: number | null;
  status?: string | null;
  seasonYear?: number | null;
  startDate?: { year?: number | null } | null;
  isAdult?: boolean | null;
  format?: string | null;
  genres?: string[] | null;
  countryOfOrigin?: string | null;
  title?: {
    english?: string | null;
    romaji?: string | null;
    native?: string | null;
  } | null;
  coverImage?: { extraLarge?: string | null; large?: string | null } | null;
  tags?: Array<{ name?: string | null }> | null;
  logoUrl?: string;
};

type AniListPage = {
  media: Anime[];
  pageInfo: { hasNextPage: boolean };
};

const QUERY = `
  query BrowseAnime($page: Int, $sort: [MediaSort], $status: MediaStatus, $year: Int) {
    Page(page: $page, perPage: 30) {
      pageInfo { hasNextPage }
      media(
        type: ANIME
        isAdult: false
        sort: $sort
        status: $status
        seasonYear: $year
        format_in: [TV, ONA, OVA]
        countryOfOrigin: JP
      ) {
        id
        idMal
        status
        seasonYear
        startDate { year }
        isAdult
        format
        genres
        countryOfOrigin
        title { english romaji native }
        coverImage { extraLarge large }
        tags { name }
      }
    }
  }
`;

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsBlocked(value: string, terms: string[]) {
  const normalized = normalize(value);
  return terms.some((term) => normalized.includes(normalize(term)));
}

function isAllowedAnime(anime: Anime, tab: BrowseTab) {
  const englishTitle = anime.title?.english?.trim();
  if (!englishTitle || anime.isAdult || anime.countryOfOrigin !== "JP") return false;
  if (!anime.coverImage?.extraLarge && !anime.coverImage?.large) return false;
  if (!anime.format || !["TV", "ONA", "OVA"].includes(anime.format)) return false;
  if (tab === "airing" && anime.status !== "RELEASING") return false;

  const allTitles = [englishTitle, anime.title?.romaji, anime.title?.native]
    .filter(Boolean)
    .join(" ");
  const genres = (anime.genres ?? []).join(" ");
  const tags = (anime.tags ?? []).map((tag) => tag.name ?? "").join(" ");

  if (containsBlocked(allTitles, blockedTerms)) return false;
  if (containsBlocked(genres, blockedGenres)) return false;
  if (containsBlocked(tags, [...blockedTerms, ...blockedTags])) return false;

  if (tab === "year") {
    const year = anime.seasonYear ?? anime.startDate?.year;
    if (year !== 2025 && year !== 2026) return false;
  }

  return true;
}

async function fetchAnimePage(
  page: number,
  tab: BrowseTab,
  sort: SortMode,
): Promise<AniListPage> {
  const request = async (year?: number) => {
    const response = await fetch(ANILIST_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        query: QUERY,
        variables: {
          page,
          year,
          status: tab === "airing" ? "RELEASING" : undefined,
          sort: SORTS[sort],
        },
      }),
    });

    if (!response.ok) throw new Error("AniList request failed");
    const result = (await response.json()) as {
      data?: { Page?: AniListPage };
      errors?: unknown[];
    };
    if (result.errors || !result.data?.Page) throw new Error("Invalid AniList response");
    return result.data.Page;
  };

  if (tab === "airing") return request();

  const pages = await Promise.all([request(2026), request(2025)]);
  return {
    media: pages.flatMap((result) => result.media),
    pageInfo: { hasNextPage: pages.some((result) => result.pageInfo.hasNextPage) },
  };
}

const CACHE_KEY = "playnime_browse_v1";

function readCache(): Anime[] {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { items?: Anime[] };
    return Array.isArray(parsed.items)
      ? parsed.items.filter((item) => item?.id && item?.logoUrl)
      : [];
  } catch {
    return [];
  }
}

function BrowsePage() {
  const [tab, setTab] = useState<BrowseTab>("year");
  const [sort, setSort] = useState<SortMode>("popular");
  const [anime, setAnime] = useState<Anime[]>(() => readCache());
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const requestId = useRef(0);
  const sentinel = useRef<HTMLDivElement>(null);
  const fetchEnglishLogos = useServerFn(getEnglishAnimeLogos);

  const load = useCallback(
    async (nextPage: number, reset: boolean) => {
      const currentRequest = ++requestId.current;
      setLoading(true);
      setError(false);
      try {
        const result = await fetchAnimePage(nextPage, tab, sort);
        if (currentRequest !== requestId.current) return;
        const filtered = result.media.filter((item) => isAllowedAnime(item, tab));
        const ids = filtered.map((item) => item.id);
        let logoMap = await fetchEnglishLogos({ data: { ids } });
        if (filtered.length > 0 && Object.keys(logoMap).length === 0) {
          logoMap = await fetchEnglishLogos({ data: { ids } });
        }
        const withLogos = filtered.flatMap((item) => {
          const logoUrl = logoMap[String(item.id)];
          return logoUrl ? [{ ...item, logoUrl }] : [];
        });
        if (currentRequest !== requestId.current) return;
        setAnime((current) => {
          if (reset && withLogos.length === 0 && current.length > 0) {
            return current;
          }
          const source = reset ? withLogos : [...current, ...withLogos];
          const merged = Array.from(
            new Map(source.map((item) => [item.id, item])).values(),
          );
          if (merged.length > 0) {
            try {
              sessionStorage.setItem(
                CACHE_KEY,
                JSON.stringify({ items: merged.slice(0, 120) }),
              );
            } catch {
              /* cache cheio */
            }
          }
          return merged;
        });
        setHasMore(result.pageInfo.hasNextPage);
        setPage(nextPage + 1);
      } catch {
        if (currentRequest === requestId.current) setError(true);
      } finally {
        if (currentRequest === requestId.current) setLoading(false);
      }
    },
    [fetchEnglishLogos, sort, tab],
  );

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    void load(1, true);
  }, [load]);

  useEffect(() => {
    const target = sentinel.current;
    if (!target) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && hasMore && !loading && anime.length > 0) {
        void load(page, false);
      }
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [anime.length, hasMore, load, loading, page]);

  return (
    <main className="min-h-screen bg-background pb-24 text-foreground">
      <div className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xl">
        <header className="flex h-14 items-center gap-3 px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground" aria-label="PlayNime">
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          </div>
          <span className="text-base font-extrabold">PlayNime</span>
        </header>

        <div className="flex gap-6 px-4" aria-label="Browse category">
          <button
            className={`tab-button ${tab === "year" ? "is-active" : ""}`}
            type="button"
            onClick={() => setTab("year")}
          >
            This Year
          </button>
          <button
            className={`tab-button ${tab === "airing" ? "is-active" : ""}`}
            type="button"
            onClick={() => setTab("airing")}
          >
            Now Airing
          </button>
        </div>

        <div className="flex gap-2 px-4 py-2.5" aria-label="Sort anime">
          <button
            className={`filter-chip ${sort === "popular" ? "is-active" : ""}`}
            type="button"
            onClick={() => setSort("popular")}
          >
            Popular
          </button>
          <button
            className={`filter-chip ${sort === "new" ? "is-active" : ""}`}
            type="button"
            onClick={() => setSort("new")}
          >
            New
          </button>
        </div>
      </div>

      <section className="anime-grid" aria-label="Anime catalog">
        {anime.map((item) => {
          const title = item.title?.english?.trim();
          const image = item.coverImage?.extraLarge ?? item.coverImage?.large;
          if (!title || !image || !item.logoUrl) return null;
          return (
            <a
              className="anime-item"
              key={item.id}
              href={`/detalhes.html?id=${item.id}${item.idMal ? `&mal=${item.idMal}` : ""}`}
              aria-label={`Open ${title} details`}
            >
              <div className="anime-cover">
                <img src={image} alt={`${title} cover`} loading="lazy" referrerPolicy="no-referrer" />
                <div className="cover-logo-wrap">
                  <img
                    className="cover-logo"
                    src={item.logoUrl}
                    alt={`${title} logo`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </a>
          );
        })}
        {!loading && !error && anime.length === 0 && (
          <p className="catalog-message">No anime found.</p>
        )}
        {error && <p className="catalog-message">Could not load anime.</p>}
      </section>

      <div ref={sentinel} className="h-10" aria-hidden="true">
        {loading && <div className="loading-spinner" />}
      </div>

      <BottomNavigation active="browse" />
    </main>
  );
}
