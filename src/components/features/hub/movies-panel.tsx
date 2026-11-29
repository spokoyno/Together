"use client";

import { Check, Clapperboard, FolderPlus, Plus, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
import { TabGrid } from "@/components/ui/tab-grid";
import { RatingDisplay, RatingInput } from "@/components/ui/rating-stars";
import type { HubMovie, HubMovieCollection, MovieSearchResult } from "@/components/features/hub/types";
import { addMovieEntry } from "@/lib/hub/actions";
import {
  addMovieToCollection,
  createMovieCollection,
  deleteMovieEntry,
  markMovieWatched,
  saveMovieReview,
  updateMovieRating,
} from "@/lib/hub/extended-actions";
import { SharedCollectionsPanel } from "@/components/features/hub/shared-collections-panel";
import { ModalSheet } from "@/components/ui/modal-sheet";

type MoviesPanelProps = {
  movies: HubMovie[];
  collections: HubMovieCollection[];
  userId: string;
  partnerId: string;
  partnerName: string;
  isAdmin?: boolean;
};

type MoviesTab = "want" | "watched" | "collections" | "community";

type WatchModalState = {
  movieId: string;
  title: string;
  rating: number;
  review: string;
};

type CollectionPickerState = {
  movieId: string;
  movieTitle: string;
};

function posterUrl(path: string | null) {
  return path ? `https://image.tmdb.org/t/p/w342${path}` : null;
}

function sortWatchedMovies(movies: HubMovie[], userId: string, partnerId: string) {
  return [...movies].sort((a, b) => {
    const aMissing = !a.ratings[userId] || !a.ratings[partnerId];
    const bMissing = !b.ratings[userId] || !b.ratings[partnerId];
    if (aMissing !== bMissing) {
      return aMissing ? -1 : 1;
    }
    return 0;
  });
}

function MoviePoster({ url, size = "card" }: { url: string | null; size?: "card" | "thumb" }) {
  const cardClass = size === "card" ? "size-28 shrink-0 rounded-2xl" : "size-12 shrink-0 rounded-xl";

  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt="" className={`${cardClass} object-cover`} src={url} />
    );
  }

  return (
    <div className={`grid ${cardClass} place-items-center bg-input-bg text-muted`}>
      <Clapperboard aria-hidden className={size === "card" ? "size-7" : "size-5"} />
    </div>
  );
}

export function MoviesPanel({ movies, collections, userId, partnerId, partnerName, isAdmin = false }: MoviesPanelProps) {
  const [tab, setTab] = useState<MoviesTab>("want");
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [collectionTitle, setCollectionTitle] = useState("");
  const [selectedMovieIds, setSelectedMovieIds] = useState<string[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MovieSearchResult[]>([]);
  const [selected, setSelected] = useState<MovieSearchResult | null>(null);
  const [watchModal, setWatchModal] = useState<WatchModalState | null>(null);
  const [collectionPicker, setCollectionPicker] = useState<CollectionPickerState | null>(null);
  const [reviewDrafts, setReviewDrafts] = useState<Record<string, string>>({});
  const [ratingDrafts, setRatingDrafts] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { t } = useLanguage();

  const wantMovies = useMemo(() => movies.filter((movie) => movie.status === "want"), [movies]);
  const watchedMovies = useMemo(
    () => sortWatchedMovies(
      movies.filter((movie) => movie.status === "watched"),
      userId,
      partnerId,
    ),
    [movies, userId, partnerId],
  );

  async function searchMovies(value: string) {
    setQuery(value);
    if (value.trim().length < 2) {
      setResults([]);
      return;
    }

    const response = await fetch(`/api/movies/search?q=${encodeURIComponent(value.trim())}`);
    const payload = (await response.json()) as { results?: MovieSearchResult[]; error?: string };
    if (payload.error) {
      setError(payload.error);
    }
    setResults(payload.results ?? []);
  }

  function addMovie() {
    if (!selected) {
      return;
    }

    setError("");
    startTransition(async () => {
      const result = await addMovieEntry({
        tmdbId: selected.id,
        title: selected.title,
        posterPath: selected.posterPath,
        rating: 8,
      });

      if (!result.ok) {
        setError(result.error ?? t("moviesErrorAdd"));
        return;
      }

      setShowSearch(false);
      setQuery("");
      setResults([]);
      setSelected(null);
      router.refresh();
    });
  }

  function openWatchModal(movie: HubMovie) {
    setWatchModal({
      movieId: movie.id,
      title: movie.title,
      rating: movie.ratings[userId] ?? 8,
      review: movie.reviews[userId] ?? "",
    });
  }

  function submitWatchModal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!watchModal) {
      return;
    }

    setError("");
    startTransition(async () => {
      const result = await markMovieWatched(watchModal.movieId, watchModal.rating, watchModal.review);
      if (!result.ok) {
        setError(result.error ?? t("hubErrorSave"));
        return;
      }
      setWatchModal(null);
      router.refresh();
    });
  }

  function saveFeedback(movieId: string) {
    const review = reviewDrafts[movieId] ?? "";
    const movie = watchedMovies.find((row) => row.id === movieId);
    const rating = ratingDrafts[movieId] ?? movie?.ratings[userId] ?? 8;

    startTransition(async () => {
      const ratingResult = await updateMovieRating(movieId, rating);
      if (!ratingResult.ok) {
        setError(ratingResult.error ?? t("hubErrorSave"));
        return;
      }
      const reviewResult = await saveMovieReview(movieId, review);
      if (!reviewResult.ok) {
        setError(reviewResult.error ?? t("hubErrorReview"));
        return;
      }
      router.refresh();
    });
  }

  function toggleMovieSelection(movieId: string) {
    setSelectedMovieIds((current) =>
      current.includes(movieId) ? current.filter((id) => id !== movieId) : [...current, movieId],
    );
  }

  function submitCreateCollection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await createMovieCollection(collectionTitle, selectedMovieIds);
      if (!result.ok) {
        setError(result.error ?? t("hubErrorCollection"));
        return;
      }
      setShowCreateCollection(false);
      setCollectionTitle("");
      setSelectedMovieIds([]);
      router.refresh();
    });
  }

  function removeMovie(movieId: string) {
    startTransition(async () => {
      const result = await deleteMovieEntry(movieId);
      if (!result.ok) {
        setError(result.error ?? t("commonErrorGeneric"));
        return;
      }
      router.refresh();
    });
  }

  return (
    <>
      <TabGrid
        onChange={setTab}
        tabs={[
          { id: "want", label: t("moviesWantWatch") },
          { id: "watched", label: t("moviesWatchedTab") },
          { id: "collections", label: t("moviesMyCollections") },
          { id: "community", label: t("sharedCollectionsTab") },
        ]}
        value={tab}
      />

      {error ? <p className="mb-3 alert-error rounded-xl px-3 py-2 text-sm">{error}</p> : null}

      {tab === "community" ? (
        <SharedCollectionsPanel embedded isAdmin={isAdmin} kind="movie" searchPath="/api/movies/search" />
      ) : tab === "collections" ? (
        <section className="grid gap-3">
          {collections.length ? (
            <div className="grid gap-3">
              {collections.map((collection) => (
                <article className="rounded-3xl surface-panel p-4" key={collection.id}>
                  <div>
                    <p className="font-bold">{collection.title}</p>
                    <p className="mt-1 text-xs text-muted">{collection.author_name}</p>
                  </div>

                  {collection.items.length ? (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {collection.items.map((item) => (
                        <figure className="overflow-hidden rounded-xl" key={item.id}>
                          {item.poster_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img alt="" className="aspect-[2/3] w-full object-cover" src={item.poster_url} />
                          ) : (
                            <div className="grid aspect-[2/3] place-items-center bg-input-bg text-xl">🎬</div>
                          )}
                          <figcaption className="mt-1 line-clamp-2 text-[11px] font-medium">{item.title}</figcaption>
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-muted">{t("hubEmptyShort")}</p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <EmptyState description={t("hubCollectionEmptyDesc")} title={t("hubCollectionEmpty")} />
          )}
        </section>
      ) : tab === "want" ? (
        wantMovies.length ? (
          <section className="grid grid-cols-2 gap-3">
            {wantMovies.map((movie) => (
              <article className="group flex flex-col" key={movie.id}>
                <div className="relative overflow-hidden rounded-[1.35rem] surface-card">
                  {movie.poster_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt=""
                      className="aspect-[2/3] w-full object-cover"
                      height={513}
                      loading="lazy"
                      src={movie.poster_url}
                      width={342}
                    />
                  ) : (
                    <div className="grid aspect-[2/3] w-full place-items-center bg-input-bg text-muted">
                      <Clapperboard aria-hidden className="size-9" />
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" />
                  <div className="absolute right-2 top-2">
                    <ConfirmDeleteButton disabled={isPending} onConfirm={() => removeMovie(movie.id)} />
                  </div>
                  <div className="absolute inset-x-2 bottom-2 flex items-center gap-1.5">
                    <button
                      className="btn-primary inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold"
                      disabled={isPending}
                      onClick={() => openWatchModal(movie)}
                      type="button"
                    >
                      <Check aria-hidden className="size-3.5" strokeWidth={2.6} />
                      {t("hubWatched")}
                    </button>
                    {collections.length ? (
                      <button
                        aria-label={t("hubToCollection")}
                        className="grid size-9 shrink-0 place-items-center rounded-xl bg-black/60 text-white"
                        disabled={isPending}
                        onClick={() => setCollectionPicker({ movieId: movie.id, movieTitle: movie.title })}
                        type="button"
                      >
                        <FolderPlus aria-hidden className="size-4" />
                      </button>
                    ) : null}
                  </div>
                </div>
                <h2 className="mt-2 line-clamp-2 px-1 text-sm font-semibold leading-snug">{movie.title}</h2>
              </article>
            ))}
          </section>
        ) : (
          <EmptyState
            description={t("moviesListEmptyDesc")}
            icon={Clapperboard}
            title={t("moviesListEmpty")}
          />
        )
      ) : (
        <section className="grid gap-4">
          {watchedMovies.length ? (
            watchedMovies.map((movie) => {
              const myRating = movie.ratings[userId];
              const partnerRating = movie.ratings[partnerId];
              const myReview = movie.reviews[userId];
              const partnerReview = movie.reviews[partnerId];

              return (
                <article className="overflow-hidden rounded-3xl surface-panel" key={movie.id}>
                  <div className="flex gap-4 p-4">
                    <MoviePoster url={movie.poster_url} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-bold leading-snug">{movie.title}</h2>
                        <ConfirmDeleteButton disabled={isPending} onConfirm={() => removeMovie(movie.id)} />
                      </div>
                      <div className="mt-3 space-y-2">
                        <div>
                          <p className="mb-1 text-xs text-muted">{t("commonYou")}</p>
                          <RatingInput
                            onChange={(value) =>
                              setRatingDrafts((current) => ({ ...current, [movie.id]: value }))
                            }
                            value={ratingDrafts[movie.id] ?? myRating ?? 8}
                          />
                        </div>
                        <RatingDisplay label={partnerName} value={partnerRating} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-border px-4 py-4">
                    {partnerReview ? (
                      <p className="rounded-xl surface-input px-3 py-2 text-sm">
                        <span className="font-semibold">{partnerName}: </span>
                        {partnerReview}
                      </p>
                    ) : null}
                    <textarea
                      className="min-h-20 w-full rounded-xl surface-input px-3 py-2 text-sm"
                      onChange={(event) =>
                        setReviewDrafts((current) => ({
                          ...current,
                          [movie.id]: event.target.value,
                        }))
                      }
                      placeholder={t("hubReviewAfter")}
                      value={reviewDrafts[movie.id] ?? myReview ?? ""}
                    />
                    <button
                      className="rounded-xl btn-primary px-3 py-2.5 text-xs font-semibold disabled:opacity-60"
                      disabled={isPending}
                      onClick={() => saveFeedback(movie.id)}
                      type="button"
                    >
                      {t("hubSaveReview")}
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <EmptyState
              description={t("moviesWatchedEmptyDesc")}
              title={t("moviesWatchedEmpty")}
            />
          )}
        </section>
      )}

      {tab === "want" ? (
        <button
          aria-label={t("moviesAddMovie")}
          className="fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+5.25rem)] right-5 z-30 grid size-14 place-items-center rounded-full btn-primary active:scale-95"
          onClick={() => setShowSearch(true)}
          type="button"
        >
          <Plus aria-hidden className="size-7" strokeWidth={2.2} />
        </button>
      ) : null}

      {tab === "collections" ? (
        <button
          aria-label={t("hubCreateCollection")}
          className="fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+5.25rem)] right-5 z-30 grid size-14 place-items-center rounded-full btn-primary active:scale-95"
          onClick={() => setShowCreateCollection(true)}
          type="button"
        >
          <Plus aria-hidden className="size-7" strokeWidth={2.2} />
        </button>
      ) : null}

      {collectionPicker ? (
        <ModalSheet onClose={() => setCollectionPicker(null)} open>
          <div className="w-full max-w-md">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-lg font-bold">{t("hubToCollection")}</p>
              <button
                aria-label={t("commonClose")}
                className="grid size-9 place-items-center rounded-full surface-input"
                onClick={() => setCollectionPicker(null)}
                type="button"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <p className="mb-3 text-sm text-muted">{collectionPicker.movieTitle}</p>
            <div className="grid gap-2">
              {collections.map((collection) => (
                <button
                  className="rounded-2xl surface-input px-4 py-3 text-left font-semibold disabled:opacity-60"
                  disabled={isPending}
                  key={collection.id}
                  onClick={() =>
                    startTransition(async () => {
                      const result = await addMovieToCollection(collection.id, collectionPicker.movieId);
                      if (!result.ok) {
                        setError(result.error ?? t("hubErrorAdd"));
                        return;
                      }
                      setCollectionPicker(null);
                      router.refresh();
                    })
                  }
                  type="button"
                >
                  {collection.title}
                </button>
              ))}
            </div>
          </div>
        </ModalSheet>
      ) : null}

      {watchModal ? (
        <ModalSheet as="form" onClose={() => setWatchModal(null)} onSubmit={submitWatchModal} open>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-lg font-bold">{t("hubWatched")}</p>
              <button
                aria-label={t("commonClose")}
                className="grid size-9 place-items-center rounded-full surface-input"
                onClick={() => setWatchModal(null)}
                type="button"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <p className="mb-3 font-semibold">{watchModal.title}</p>
            <p className="mb-2 text-sm font-semibold">{t("ratingLabel")}</p>
            <RatingInput
              disabled={isPending}
              onChange={(rating) => setWatchModal((current) => (current ? { ...current, rating } : current))}
              value={watchModal.rating}
            />
            <label className="mt-4 block text-sm font-semibold" htmlFor="watch-review">
              {t("hubYourReview")}
            </label>
            <textarea
              className="mt-2 min-h-24 w-full rounded-2xl surface-input px-4 py-3 text-sm"
              id="watch-review"
              onChange={(event) =>
                setWatchModal((current) => (current ? { ...current, review: event.target.value } : current))
              }
              placeholder={t("hubReviewPlaceholder")}
              value={watchModal.review}
            />
            <button
              className="mt-4 w-full rounded-2xl btn-primary py-3 font-semibold disabled:opacity-60"
              disabled={isPending}
              type="submit"
            >
              {isPending ? t("commonSaving") : t("commonSave")}
            </button>
        </ModalSheet>
      ) : null}

      {showCreateCollection ? (
        <ModalSheet as="form" onClose={() => {
              setShowCreateCollection(false);
              setCollectionTitle("");
              setSelectedMovieIds([]);
            }} onSubmit={submitCreateCollection} open>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-lg font-bold">{t("moviesCreateCollection")}</p>
              <button
                aria-label={t("commonClose")}
                className="grid size-9 place-items-center rounded-full surface-input"
                onClick={() => {
                  setShowCreateCollection(false);
                  setCollectionTitle("");
                  setSelectedMovieIds([]);
                }}
                type="button"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <input
              className="w-full rounded-2xl surface-input px-4 py-3"
              onChange={(event) => setCollectionTitle(event.target.value)}
              placeholder={t("hubCollectionName")}
              required
              value={collectionTitle}
            />
            {wantMovies.length ? (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold">{t("moviesFromWantList")}</p>
                <div className="grid max-h-56 gap-2 overflow-y-auto">
                  {wantMovies.map((movie) => {
                    const checked = selectedMovieIds.includes(movie.id);
                    return (
                      <label
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 ${checked ? "bg-accent-soft" : "surface-input"}`}
                        key={movie.id}
                      >
                        <input
                          checked={checked}
                          className="size-4 accent-accent-fill"
                          onChange={() => toggleMovieSelection(movie.id)}
                          type="checkbox"
                        />
                        <span className="min-w-0 flex-1 text-sm font-medium">{movie.title}</span>
                        {checked ? <Check aria-hidden className="size-4 text-accent" /> : null}
                      </label>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">{t("moviesWantListHint")}</p>
            )}
            <button
              className="mt-4 w-full rounded-2xl btn-primary py-3 font-semibold disabled:opacity-60"
              disabled={!collectionTitle.trim() || isPending}
              type="submit"
            >
              {isPending ? t("hubCreating") : t("moviesCreateCollection")}
            </button>
        </ModalSheet>
      ) : null}

      {showSearch ? (
        <ModalSheet
          onClose={() => {
            setShowSearch(false);
            setQuery("");
            setResults([]);
            setSelected(null);
          }}
          open
        >
            <p className="text-lg font-bold">{t("moviesAddMovieTitle")}</p>
            <div className="relative mt-4">
              <Search
                aria-hidden
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
              />
              <input
                className="w-full rounded-2xl surface-input py-3 pl-11 pr-4"
                onChange={(event) => void searchMovies(event.target.value)}
                placeholder={t("hubSearchPlaceholder")}
                value={query}
              />
            </div>

            <div className="mt-3 grid max-h-56 gap-2 overflow-y-auto">
              {results.map((movie) => {
                const resultPoster = posterUrl(movie.posterPath);
                const active = selected?.id === movie.id;

                return (
                  <button
                    className={`flex items-center gap-3 rounded-2xl p-2 text-left ${
                      active ? "bg-accent-soft" : "surface-input"
                    }`}
                    key={movie.id}
                    onClick={() => setSelected(movie)}
                    type="button"
                  >
                    {resultPoster ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img alt="" className="size-12 rounded-xl object-cover" src={resultPoster} />
                    ) : (
                      <div className="grid size-12 place-items-center rounded-xl bg-input-bg">🎬</div>
                    )}
                    <div>
                      <p className="font-semibold">{movie.title}</p>
                      {movie.releaseDate ? (
                        <p className="text-xs text-muted">{movie.releaseDate.slice(0, 4)}</p>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                className="rounded-2xl surface-input px-4 py-3 font-semibold"
                onClick={() => {
                  setShowSearch(false);
                  setSelected(null);
                  setQuery("");
                  setResults([]);
                }}
                type="button"
              >
                {t("commonCancel")}
              </button>
              <button
                className="rounded-2xl btn-primary px-4 py-3 font-semibold disabled:opacity-60"
                disabled={!selected || isPending}
                onClick={addMovie}
                type="button"
              >
                {isPending ? t("commonSaving") : t("commonAdd")}
              </button>
            </div>
        </ModalSheet>
      ) : null}
    </>
  );
}
