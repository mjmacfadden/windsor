"use client";
// The card maker: pick a design, write a note, share it.
// A Client Component ("use client") because it reacts to typing and clicks in the browser.
// It is first rendered on the server with the initial props, then "hydrated" in the browser.

import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import FlipCard from "./FlipCard";
import {
  categories,
  designs,
  getDesign,
  imageUrl,
  thumbUrl,
  PRINTFUL_HOME,
} from "@/lib/designs";
import { cardQuery } from "@/lib/share";
import { copyText } from "@/lib/clipboard";
import { importFavorites, saveCard, setFavorite } from "@/app/actions";

// Favorites for signed-out visitors live in localStorage, under the same key the
// old site used, so people keep the stars they already set.
// useSyncExternalStore is React's way to read from a store outside React: the
// server renders with "[]" and the browser then fills in the saved value.
const LOCAL_FAVORITES_KEY = "favorites";
const localListeners = new Set<() => void>();
function subscribeLocal(callback: () => void) {
  localListeners.add(callback);
  window.addEventListener("storage", callback); // changes made in other tabs
  return () => {
    localListeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}
function writeLocalFavorites(ids: string[] | null) {
  if (ids) localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(ids));
  else localStorage.removeItem(LOCAL_FAVORITES_KEY);
  localListeners.forEach((l) => l());
}

type Props = {
  initial: { designId?: string; to: string; from: string; message: string };
  signedIn: boolean;
  // The signed-in user's favorites from the database; null when signed out.
  accountFavorites: string[] | null;
};

export default function CardDesigner({ initial, signedIn, accountFavorites }: Props) {
  const [designId, setDesignId] = useState(getDesign(initial.designId)?.id);
  const [to, setTo] = useState(initial.to);
  const [from, setFrom] = useState(initial.from);
  const [message, setMessage] = useState(initial.message);
  const [flipped, setFlipped] = useState(false);
  const [filter, setFilter] = useState<string | null>(null);
  const [birthdayMenuOpen, setBirthdayMenuOpen] = useState(false);
  const [savedFavorites, setSavedFavorites] = useState<string[]>(accountFavorites ?? []);
  const localRaw = useSyncExternalStore(
    subscribeLocal,
    () => localStorage.getItem(LOCAL_FAVORITES_KEY) ?? "[]",
    () => "[]",
  );
  const localFavorites = useMemo<string[]>(() => JSON.parse(localRaw), [localRaw]);
  const favorites = signedIn ? savedFavorites : localFavorites;
  const [toast, setToast] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  // Remembers the last card saved, so pressing Share twice doesn't save it twice.
  const lastSaved = useRef<{ key: string; url: string } | null>(null);

  const design = getDesign(designId);

  // ----- Favorites: in the browser when signed out, in the account when signed in.
  // First visit after signing in: move the browser's stars into the account.
  useEffect(() => {
    if (signedIn && localFavorites.length > 0) {
      importFavorites(localFavorites).then((merged) => {
        setSavedFavorites(merged);
        writeLocalFavorites(null);
      });
    }
  }, [signedIn, localFavorites]);

  function toggleFavorite(id: string) {
    const isFavorite = favorites.includes(id);
    const next = isFavorite ? favorites.filter((f) => f !== id) : [...favorites, id];
    if (signedIn) {
      setSavedFavorites(next); // update the star right away ("optimistic" update)
      setFavorite(id, !isFavorite).catch(() => {
        setSavedFavorites(favorites); // put it back if the server call failed
        showToast("COULDN'T SAVE");
      });
    } else {
      writeLocalFavorites(next);
    }
  }

  // ----- Keep the address bar in step with the card, like the original site did.
  useEffect(() => {
    const blank = !designId && !to && !from && !message;
    const url = blank ? "/" : `/?${cardQuery({ designId, to, from, message }, false)}`;
    window.history.replaceState(null, "", url);
  }, [designId, to, from, message]);

  function onType(setter: (v: string) => void) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setter(e.target.value);
      if (e.target.value) setFlipped(true); // show the back while writing
    };
  }

  function chooseDesign(id: string) {
    setDesignId(id);
    setFlipped(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showToast(text: string) {
    setToast(text);
    setTimeout(() => setToast(null), 1500);
  }

  // ----- Share: signed-in users get a short saved link; everyone else the long one.
  async function share() {
    let url: string;
    if (signedIn && designId) {
      const key = JSON.stringify([designId, to, from, message]);
      if (lastSaved.current?.key === key) {
        url = lastSaved.current.url;
      } else {
        setSharing(true);
        try {
          const id = await saveCard({ designId, to, from, message });
          url = `${window.location.origin}/c/${id}`;
          lastSaved.current = { key, url };
        } catch {
          showToast("COULDN'T SAVE");
          return;
        } finally {
          setSharing(false);
        }
      }
    } else {
      url = `${window.location.origin}/?${cardQuery({ designId, to, from, message }, true)}`;
    }

    const isMobile = /Mobi|Android/i.test(navigator.userAgent);
    if (isMobile && navigator.share) {
      navigator
        .share({
          title: document.title,
          text: "I sent you a little something from Windsor Greetings.",
          url,
        })
        .catch(() => {}); // the person closed the share sheet
    } else {
      if (await copyText(url)) showToast("URL COPIED");
    }
  }

  // ----- Which thumbnails to show
  const shown = useMemo(() => {
    const list =
      filter === "favorites"
        ? designs.filter((d) => favorites.includes(d.id))
        : designs.filter((d) => !filter || d.categories.includes(filter));
    return [...list].sort((a, b) => a.categories[0].localeCompare(b.categories[0]));
  }, [filter, favorites]);

  // Clicking the active filter again clears it, as before.
  function pickFilter(id: string) {
    setBirthdayMenuOpen(false);
    setFilter((current) => (current === id ? null : id));
  }

  const btn = (active: boolean) =>
    `btn btn-sm ${active ? "btn-secondary" : "btn-outline-secondary"}`;

  return (
    <main className="container py-3">
      {toast && <p className="copied">{toast}</p>}
      <div className="row">
        <div className="col-md-6">
          <FlipCard
            imageSrc={imageUrl(design)}
            to={to}
            from={from}
            message={message}
            flipped={flipped}
            onFlip={() => setFlipped((f) => !f)}
          />
        </div>

        <div className="col-md-6 input_form">
          <form className="card mb-3" style={{ border: "none" }} onSubmit={(e) => e.preventDefault()}>
            <div className="mb-3">
              <input type="text" className="form-control" placeholder="to..." value={to} onChange={onType(setTo)} maxLength={100} />
            </div>
            <div className="mb-3">
              <input type="text" className="form-control" placeholder="from..." value={from} onChange={onType(setFrom)} maxLength={100} />
            </div>
            <div className="mb-3">
              <textarea className="form-control" rows={3} placeholder="message..." value={message} onChange={onType(setMessage)} maxLength={2000} />
            </div>
            <button type="button" className="btn btn-secondary" onClick={share} disabled={sharing}>
              {sharing ? "Saving…" : "Share"} <i className="bi bi-send" />
            </button>
            {!signedIn && (
              <p className="small text-muted mt-2 mb-0">
                <Link href="/signin" className="text-muted">Sign in</Link> to save the cards you send and keep your favorites on every device.
              </p>
            )}
          </form>

          <a href={design?.printfulUrl ?? PRINTFUL_HOME} target="_blank" rel="noreferrer" id="printful">
            <span className="btn btn-outline-secondary" id="printful_button">
              <i className="bi bi-cart" /> buy a paper copy
            </span>
          </a>

          <div className="filters">
            <p className="arrow">
              categories{" "}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/arrow_down.png" className="arrow mb-3" style={{ top: 10 }} alt="" />
            </p>
            <button className={btn(filter === "favorites")} onClick={() => pickFilter("favorites")}>
              Favorites
            </button>{" "}
            {categories.map((c) => (
              <Fragment key={c.id}>
              {c.sub ? (
                <div className="btn-group" style={{ position: "relative" }}>
                  <button className={btn(filter?.startsWith(c.id) ?? false)} onClick={() => pickFilter(c.id)}>
                    {c.label}
                  </button>
                  <button
                    type="button"
                    className={`${btn(filter?.startsWith(c.id) ?? false)} dropdown-toggle dropdown-toggle-split`}
                    aria-expanded={birthdayMenuOpen}
                    onClick={() => setBirthdayMenuOpen((o) => !o)}
                  >
                    <span className="visually-hidden">More {c.label} options</span>
                  </button>
                  {birthdayMenuOpen && (
                    <ul className="dropdown-menu" style={{ top: "100%", left: 0 }}>
                      {c.sub.map((s) => (
                        <li key={s.id} className={`dropdown-item ${filter === s.id ? "active" : ""}`} onClick={() => pickFilter(s.id)}>
                          {s.label}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <button className={btn(filter === c.id)} onClick={() => pickFilter(c.id)}>
                  {c.label}
                </button>
              )}{" "}
              </Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col">
          <div className="pt-4" id="card_images">
            {filter === "favorites" && shown.length === 0 && (
              <p className="text-muted small">Tap the star on a design to add it to your favorites.</p>
            )}
            {shown.map((d) => (
              <div className="image-container" key={d.id}>
                <button type="button" className="thumb-button" onClick={() => chooseDesign(d.id)} aria-label={`Use design: ${d.name}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumbUrl(d)} alt={d.name} className={`thumb img-thumbnail ${d.id === designId ? "selected" : ""}`} />
                </button>
                <button
                  type="button"
                  className="star-button"
                  onClick={() => toggleFavorite(d.id)}
                  aria-label={favorites.includes(d.id) ? `Remove ${d.name} from favorites` : `Add ${d.name} to favorites`}
                >
                  <i className={`bi ${favorites.includes(d.id) ? "bi-star-fill" : "bi-star"} star-icon`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
