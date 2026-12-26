"use client";
// The card maker: pick a design, write a note, share it.
// A Client Component ("use client") because it reacts to typing and clicks in the browser.
// It is first rendered on the server with the initial props, then "hydrated" in the browser.
//
// Layout (styles in app/globals.css, under "CARD MAKER"):
// - Desktop: the card and message form sit in a left column that stays in view
//   ("sticky") while you scroll; the designs fill the right side.
// - Phone: two steps, one screen each: pick a card, then write and send it.
//   `step` decides which parts show; on desktop everything shows at once.

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import FlipCard from "./FlipCard";
import HandwritingCapture, { type HandwritingCaptureHandle } from "./HandwritingCapture";
import FilterMenu, { type FilterOption } from "./FilterMenu";
import {
  aisleOrder,
  designs,
  getDesign,
  imageUrl,
  matchesOccasion,
  occasions,
  recipients,
  searchNormalize,
  searchText,
  styles,
  thumbUrl,
  upcomingHolidays,
  PRINTFUL_HOME,
} from "@/lib/designs";
import { cardQuery } from "@/lib/share";
import { copyText } from "@/lib/clipboard";
import { countCard, importFavorites, saveCard, saveHandwrittenCard, setFavorite, updateSentCard } from "@/app/actions";

// How many designs to show at first, and how many more each time you near the end.
const PAGE_SIZE = 48;

// The longest message that's still comfortable to read on a card. Cards sent
// before this limit can be longer, and the server still accepts those.
const MESSAGE_LIMIT = 1000;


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

// The card being written (design, To, From, message) is kept in this browser's
// storage, not in the address bar, so the message never ends up in the browser's
// history. The address bar shows only the design, e.g. /?imageId=50.
// - Refreshing that page brings the text back.
// - The plain home page always starts a new card, and offers the unfinished one
//   in a small bar ("Continue" or "Discard").
// - Once a card is shared or saved, its draft is gone.
const DRAFT_KEY = "card-draft";
type Draft = { designId?: string; to: string; from: string; message: string };
function readDraftText(): string | null {
  try {
    return localStorage.getItem(DRAFT_KEY);
  } catch {
    return null; // storage turned off
  }
}
function writeDraft(draft: Draft | null) {
  try {
    if (draft) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    // storage full or turned off: the draft just isn't kept
  }
}
// Whether anything was written. The user's own name alone doesn't count: it's
// filled in on the From line of every new card.
function hasText(card: { to: string; from: string; message: string }, yourName = "") {
  return Boolean(card.to || card.message || (card.from && card.from !== yourName));
}
function parseDraft(text: string | null, yourName?: string): Draft | null {
  if (!text) return null;
  try {
    const saved = JSON.parse(text) as Partial<Draft>;
    const draft = { designId: saved.designId, to: saved.to ?? "", from: saved.from ?? "", message: saved.message ?? "" };
    return hasText(draft, yourName) ? draft : null;
  } catch {
    return null;
  }
}
const noChanges = () => () => {};
// Reads the draft the first time it's asked for and sticks to that answer, so
// sharing (which clears the draft) doesn't change the card on screen.
function readDraftOnce() {
  let text: string | null | undefined;
  return () => (text === undefined ? (text = readDraftText()) : text);
}

type Step = "pick" | "write";

type Props = {
  initial: { designId?: string; to: string; from: string; message: string };
  signedIn: boolean;
  // Set when changing a card you already sent (Edit in My cards): Share becomes
  // "Save changes" and updates that card, so its link shows the new version.
  editing?: { id: string; handwritingUrl: string | null };
  // The signed-in user's favorites from the database; null when signed out.
  accountFavorites: string[] | null;
  // Their name from My cards: a new card starts with it on the From line.
  yourName?: string;
  // Today's date ("YYYY-MM-DD") from the server, which decides which seasonal
  // cards go at the front of the aisle. Coming from the server keeps the order
  // the same in the first render and in the browser.
  today: string;
};

// Decides which card the maker opens with: the one in the address, the saved
// draft, or a new one. The server can't see the draft, so it renders without it;
// the browser then opens the card maker again (the `key` change starts it fresh).
export default function CardDesigner(props: Props) {
  const { editing, yourName } = props;
  const [readDraft] = useState(readDraftOnce);
  const draftOnOpen = useSyncExternalStore(noChanges, readDraft, () => null);
  // The card in the address when the page opened. Later server refreshes pass
  // new props, which must not swap the card someone is writing.
  const [address] = useState(props.initial);
  // Set by "Continue" in the unfinished-card bar: the draft as it was then.
  const [continued, setContinued] = useState<{ draftText: string | null } | null>(null);

  // Editing a sent card, or a link with its own text, has nothing to do with the draft.
  const draft = editing || (!continued && hasText(address)) ? null : parseDraft(continued ? continued.draftText : draftOnOpen, yourName);
  // Otherwise only a refresh of the draft's own page reopens it.
  const openDraft = !!draft && (!!continued || (!!address.designId && address.designId === draft.designId));

  let start: Draft = openDraft ? draft : address;
  // A new card (not an edit) with no From yet starts with the user's name.
  if (!editing && !start.from && yourName) start = { ...start, from: yourName };
  return (
    <CardMaker
      key={continued ? "continued" : openDraft ? "draft" : "page"}
      {...props}
      initial={start}
      hasUnfinished={!!draft && !openDraft}
      onContinue={() => setContinued({ draftText: readDraftText() })}
    />
  );
}

type MakerProps = Props & {
  hasUnfinished: boolean; // there's a draft that isn't the card on screen
  onContinue: () => void;
};

function CardMaker({ initial, signedIn, accountFavorites, editing, today, yourName, hasUnfinished, onContinue }: MakerProps) {
  // The designs in drug-store aisle order, each with the words a search can match.
  const catalog = useMemo(
    () => aisleOrder(designs, today).map((d) => ({ design: d, text: searchText(d) })),
    [today],
  );
  const [designId, setDesignId] = useState(getDesign(initial.designId)?.id);
  const [to, setTo] = useState(initial.to);
  const [from, setFrom] = useState(initial.from);
  const [message, setMessage] = useState(initial.message);
  const [flipped, setFlipped] = useState(false);
  // The note is typed, or handwritten (signed-in users): a photo of a note on
  // paper, cleaned up into a card-sized image. One or the other, never both.
  const [noteMode, setNoteMode] = useState<"type" | "hand">(editing?.handwritingUrl ? "hand" : "type");
  // A data: URL for a note made here, or the stored note's address when editing.
  const [handwriting, setHandwriting] = useState<string | null>(editing?.handwritingUrl ?? null);
  const [captureOpen, setCaptureOpen] = useState(false);
  const captureRef = useRef<HandwritingCaptureHandle>(null);

  // Open the handwriting panel, starting the camera unless there's a photo to adjust.
  function openCapture() {
    setCaptureOpen(true);
    captureRef.current?.openCamera();
  }
  // Phone steps. A link that already names a design opens on "write".
  const [step, setStep] = useState<Step>(getDesign(initial.designId) ? "write" : "pick");

  // Browsing: an occasion, a style, who it's for, favorites only, and search words.
  const [occasion, setOccasion] = useState<string | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [style, setStyle] = useState<string | null>(null);
  const [recipient, setRecipient] = useState<string | null>(null);
  const [query, setQuery] = useState("");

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
  // The card in My cards that this one is saved as (signed-in users).
  // key: what it held when last saved; shared: its link has been handed out.
  // A card opened with Edit starts out saved and shared.
  const saved = useRef<{ id: string; key: string; shared: boolean } | null>(
    editing ? { id: editing.id, key: "", shared: true } : null,
  );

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

  // ----- The address bar shows the chosen design; the text is kept as a draft
  // in this browser (see DRAFT_KEY). When editing a sent card neither changes:
  // the address stays /?edit=<id>.
  // An older draft is left alone until something is written here: only picking a
  // design doesn't replace it.
  const wrote = useRef(hasText(initial, yourName));
  const finishedKey = useRef<string | null>(null); // the card as last shared or saved
  const [offerClosed, setOfferClosed] = useState(false); // the "unfinished card" bar
  useEffect(() => {
    if (editing) return;
    window.history.replaceState(null, "", designId ? `/?imageId=${encodeURIComponent(designId)}` : "/");
    const written = hasText({ to, from, message }, yourName);
    if (written) wrote.current = true;
    if (!wrote.current) return;
    const key = JSON.stringify([designId, to, from, message]);
    writeDraft(written && finishedKey.current !== key ? { designId, to, from, message } : null);
  }, [designId, to, from, message, editing, yourName]);

  // Shared or saved: it's no longer a draft, so the next visit starts a new card.
  function finishDraft() {
    if (editing) return;
    finishedKey.current = JSON.stringify([designId, to, from, message]);
    if (wrote.current) writeDraft(null);
  }

  // Signing in comes back to this design, which brings the text back too.
  const signInUrl = designId ? `/signin?callbackUrl=${encodeURIComponent(`/?imageId=${designId}`)}` : "/signin";

  // ----- Anonymous counts for the admin graph: a card is "made" the first time
  // someone writes on it (once per visit), "shared" each time a new link goes out.
  const madeCounted = useRef(false);
  useEffect(() => {
    if (editing || madeCounted.current || !designId) return;
    const wrote = to !== initial.to || from !== initial.from || message !== initial.message || !!handwriting;
    if (!wrote) return;
    madeCounted.current = true;
    countCard("made", designId).catch(() => {});
  }, [designId, to, from, message, handwriting, editing, initial]);
  const sharedLinks = useRef(new Set<string>());

  function onType(setter: (v: string) => void) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setter(e.target.value);
      setOfferClosed(true); // this card is the draft now
      if (e.target.value) setFlipped(true); // show the back while writing
    };
  }

  // Picking a design no longer jumps to the top: on desktop the card is
  // already in view, and on a phone the bar at the bottom takes you on.
  function chooseDesign(id: string) {
    setDesignId(id);
    setFlipped(false);
  }

  function goTo(next: Step) {
    setStep(next);
    setPreviewOpen(false);
    window.scrollTo({ top: 0 });
  }

  function showToast(text: string) {
    setToast(text);
    setTimeout(() => setToast(null), 1500);
  }

  // ----- Saving to My cards (signed-in users) -----
  // Makes sure the card as it is now is saved, and returns its id, or null if it
  // couldn't be. Saving again updates the same card, until its link has been
  // shared: after that, changes become a new card, so a card someone already
  // has never changes under them. (Unless you opened it with Edit to change it.)
  async function saveToMyCards(): Promise<string | null> {
    if (!designId) {
      showToast("PICK A CARD FIRST");
      return null;
    }
    const handwritten = noteMode === "hand";
    if (handwritten && !handwriting) {
      showToast("ADD YOUR NOTE FIRST");
      return null;
    }
    const key = handwritten ? JSON.stringify([designId, handwriting]) : JSON.stringify([designId, to, from, message]);
    const current = saved.current;
    if (current && current.key === key) return current.id;

    setSharing(true);
    try {
      if (current && (!current.shared || editing?.id === current.id)) {
        await updateSentCard(current.id, {
          designId,
          to,
          from,
          message,
          note: handwritten ? "hand" : "typed",
          // Only a newly made note is sent; otherwise the stored one is kept.
          image: handwritten && handwriting?.startsWith("data:") ? handwriting : undefined,
        });
        saved.current = { ...current, key };
      } else {
        const id = handwritten
          ? await saveHandwrittenCard(designId, handwriting!)
          : await saveCard({ designId, to, from, message });
        saved.current = { id, key, shared: false };
      }
      return saved.current.id;
    } catch {
      showToast("COULDN'T SAVE");
      return null;
    } finally {
      setSharing(false);
    }
  }

  async function save() {
    if (!(await saveToMyCards())) return;
    finishDraft();
    showToast(editing ? "CHANGES SAVED" : "SAVED TO MY CARDS");
  }

  // ----- Share: signed-in users get a short saved link; everyone else the long one.
  async function share() {
    let url: string;
    if (signedIn) {
      const id = await saveToMyCards();
      if (!id) return;
      saved.current = { ...saved.current!, shared: true };
      url = `${window.location.origin}/c/${id}`;
    } else if (noteMode === "hand") {
      showToast("SIGN IN FIRST");
      return;
    } else {
      url = `${window.location.origin}/?${cardQuery({ designId, to, from, message }, true)}`;
    }
    if (designId && !sharedLinks.current.has(url)) {
      sharedLinks.current.add(url);
      countCard("shared", designId).catch(() => {});
    }

    const isMobile = /Mobi|Android/i.test(navigator.userAgent);
    if (isMobile && navigator.share) {
      navigator
        .share({
          title: document.title,
          text: "I sent you a little something from Windsor Greetings.",
          url,
        })
        .then(finishDraft)
        .catch(() => {}); // the person closed the share sheet
    } else {
      if (await copyText(url)) {
        finishDraft();
        showToast("URL COPIED");
      }
    }
  }

  // ----- Which designs match the filters and search
  // Each filter (occasion, style, who it's for) narrows the others. `count` tells
  // how many cards a choice would show, given the rest of the filters and the search.
  const filters = useMemo(() => {
    const words = searchNormalize(query).split(" ").filter(Boolean);
    type Picks = { occasion: string | null; style: string | null; recipient: string | null };
    const passes = ({ design: d, text }: (typeof catalog)[number], p: Picks) =>
      (!favoritesOnly || favorites.includes(d.id)) &&
      (!p.occasion || matchesOccasion(d, p.occasion)) &&
      (!p.style || d.tags.includes(p.style)) &&
      (!p.recipient || d.recipients.includes(p.recipient)) &&
      words.every((w) => text.includes(w));
    const picks: Picks = { occasion, style, recipient };
    return {
      matching: catalog.filter((c) => passes(c, picks)).map(({ design: d }) => d),
      count: (change: Partial<Picks>) => catalog.filter((c) => passes(c, { ...picks, ...change })).length,
    };
  }, [catalog, occasion, style, recipient, favoritesOnly, query, favorites]);
  const matching = filters.matching;

  // Show the first PAGE_SIZE, then more as you scroll. The count resets whenever
  // the filters change; keying it to them avoids a reset effect.
  const filterKey = `${occasion}|${style}|${recipient}|${favoritesOnly}|${query}`;
  const [page, setPage] = useState({ key: filterKey, count: PAGE_SIZE });
  const count = page.key === filterKey ? page.count : PAGE_SIZE;
  const shown = matching.slice(0, count);
  const hasMore = matching.length > count;

  // A marker after the last thumbnail: when it scrolls into view, show more.
  const moreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const marker = moreRef.current;
    if (!marker || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setPage({ key: filterKey, count: count + PAGE_SIZE });
      },
      { rootMargin: "600px" }, // start loading a bit before the end
    );
    observer.observe(marker);
    return () => observer.disconnect();
  }, [hasMore, filterKey, count]);

  // ----- Phone: a large preview of the chosen card, opened from the bar at the
  // bottom. The arrows (or a swipe) step through the cards that match the
  // filters, choosing each one, so "Write message" below always uses it.
  const [previewOpen, setPreviewOpen] = useState(false);
  const previewShown = previewOpen && step === "pick" && !!design;
  const previewIndex = matching.findIndex((d) => d.id === designId);
  function stepPreview(by: 1 | -1) {
    if (matching.length === 0) return;
    const i = previewIndex < 0 ? (by === 1 ? 0 : matching.length - 1) : (previewIndex + by + matching.length) % matching.length;
    chooseDesign(matching[i].id);
  }
  const swipeStart = useRef<number | null>(null);

  // While it's open: no page scrolling behind it, and the keyboard works too.
  useEffect(() => {
    if (!previewShown) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewOpen(false);
      if (e.key === "ArrowRight") nextRef.current?.click();
      if (e.key === "ArrowLeft") prevRef.current?.click();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [previewShown]);
  const nextRef = useRef<HTMLButtonElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);

  // The choices in each filter menu. Occasion and Holiday share one setting, so
  // picking in one clears the other. Birthday lists its subs right under it.
  const occasionOptions: FilterOption[] = occasions
    .filter((o) => o.id !== "holidays")
    .flatMap((o) => [
      { id: o.id, label: o.label, count: filters.count({ occasion: o.id }) },
      ...(o.sub ?? []).map((s) => ({ id: s.id, label: s.label, count: filters.count({ occasion: s.id }), indent: true })),
    ]);
  // Holidays, soonest first, after "All holidays".
  const holidayOptions: FilterOption[] = [
    { id: "holidays", label: "All holidays", count: filters.count({ occasion: "holidays" }) },
    ...upcomingHolidays(today).map((h) => ({ id: h.id, label: h.label, count: filters.count({ occasion: h.id }) })),
  ];
  const isHoliday = holidayOptions.some((h) => h.id === occasion);
  // A birthday sub reads "Birthday for boys" on the button; a holiday is just its name.
  const birthdaySub = occasions.find((o) => o.id === "birthday")?.sub?.find((s) => s.id === occasion);
  const occasionLabel = birthdaySub ? `Birthday ${birthdaySub.label.toLowerCase()}` : undefined;
  const styleOptions: FilterOption[] = styles.map((s) => ({ id: s.id, label: s.label, count: filters.count({ style: s.id }) }));
  const recipientOptions: FilterOption[] = recipients.map((r) => ({ id: r.id, label: r.label, count: filters.count({ recipient: r.id }) }));
  const recipientLabel = recipients.find((r) => r.id === recipient)?.label;

  return (
    <main className="designer" data-step={step}>
      {toast && <p className="copied">{toast}</p>}
      {editing && (
        <div className="editing-banner">
          <span>
            <i className="bi bi-pencil" /> Editing a card you sent. Saving updates the link you already shared.
          </span>
          <span className="editing-links">
            <a href={`/c/${editing.id}`} target="_blank" rel="noreferrer">View card</a>
            <Link href="/account">Done</Link>
          </span>
        </div>
      )}

      {hasUnfinished && !offerClosed && (
        <div className="editing-banner">
          <span>
            <i className="bi bi-pencil" /> You have an unfinished card.
          </span>
          <span className="editing-links">
            <button type="button" onClick={onContinue}>Continue</button>
            <button
              type="button"
              onClick={() => {
                writeDraft(null);
                setOfferClosed(true);
              }}
            >
              Discard
            </button>
          </span>
        </div>
      )}

      {/* ---------- The card and its message (left column on desktop) ---------- */}
      <aside className="composer">
        <div className="step-header only-mobile">
          {step === "write" && (
            <>
              <button type="button" className="btn btn-link btn-sm back-link" onClick={() => goTo("pick")}>
                <i className="bi bi-chevron-left" /> Change card
              </button>
              <span>Write your card</span>
            </>
          )}
        </div>

        <FlipCard
          imageSrc={imageUrl(design)}
          to={to}
          from={from}
          message={message}
          handwritingSrc={noteMode === "hand" ? handwriting : null}
          flipped={flipped}
          onFlip={() => setFlipped((f) => !f)}
        />

        <form className="fields" onSubmit={(e) => e.preventDefault()}>
          <div className="note-mode btn-group w-100" role="group" aria-label="How to write your note">
            <button
              type="button"
              className={`btn btn-sm ${noteMode === "type" ? "btn-secondary" : "btn-outline-secondary"}`}
              aria-pressed={noteMode === "type"}
              onClick={() => setNoteMode("type")}
            >
              <i className="bi bi-keyboard" /> Type it
            </button>
            <button
              type="button"
              className={`btn btn-sm ${noteMode === "hand" ? "btn-secondary" : "btn-outline-secondary"}`}
              aria-pressed={noteMode === "hand"}
              onClick={() => {
                setNoteMode("hand");
                if (handwriting) setFlipped(true);
                if (signedIn) openCapture(); // straight to the camera, or to the note to change it
              }}
            >
              <i className="bi bi-pen" /> {handwriting && signedIn ? "Change note" : "Write by hand"}
            </button>
          </div>

          {noteMode === "type" ? (
            <>
              <div className="name-fields">
                <input type="text" className="form-control" placeholder="to..." value={to} onChange={onType(setTo)} maxLength={100} />
                <input type="text" className="form-control" placeholder="from..." value={from} onChange={onType(setFrom)} maxLength={100} />
              </div>
              <textarea className="form-control" rows={3} placeholder="message..." value={message} onChange={onType(setMessage)} maxLength={MESSAGE_LIMIT} />
              {message.length >= MESSAGE_LIMIT - 100 && (
                <p className="message-left" role="status">
                  {message.length < MESSAGE_LIMIT ? `${MESSAGE_LIMIT - message.length} characters left` : "That's as long as a message can be"}
                </p>
              )}
            </>
          ) : !signedIn ? (
            <p className="hand-note small text-muted">
              Write a note on paper and we&apos;ll put it on the card in your own handwriting.{" "}
              <Link href={signInUrl} className="text-muted">Sign in</Link> (it&apos;s free) to add one.
            </p>
          ) : null}
        </form>

        <div className="send-actions">
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-secondary flex-fill" onClick={share} disabled={sharing}>
              {sharing ? "Saving…" : "Share"} <i className="bi bi-send" />
            </button>
            {signedIn && (
              <button type="button" className="btn btn-outline-secondary flex-fill" onClick={save} disabled={sharing}>
                {editing ? "Save changes" : "Save"} <i className="bi bi-bookmark" />
              </button>
            )}
          </div>
          {!signedIn && (
            <p className="small text-muted my-0">
              <Link href={signInUrl} className="text-muted">Sign in</Link> to get a short link, save the cards you send and keep your favorites.
            </p>
          )}
          <a href={design?.printfulUrl ?? PRINTFUL_HOME} target="_blank" rel="noreferrer" className="btn btn-outline-secondary w-100 paper-copy">
            <i className="bi bi-cart" /> buy a paper copy
          </a>
        </div>
      </aside>

      {signedIn && (
        <HandwritingCapture
          ref={captureRef}
          open={captureOpen}
          onClose={() => {
            setCaptureOpen(false);
            if (!handwriting) setNoteMode("type"); // closed without a note: back to typing
          }}
          onUse={(png) => {
            setHandwriting(png);
            setCaptureOpen(false);
            setFlipped(true);
          }}
        />
      )}

      {/* ---------- Browsing the designs (right side on desktop) ---------- */}
      <section className="browser" aria-label="Card designs">
        <div className="browse-tools">
          <h1 className="pick-title only-mobile">Pick a card</h1>
          <div className="search">
            <i className="bi bi-search" aria-hidden="true" />
            <input
              type="search"
              className="form-control"
              placeholder="Search cards: corgi, pirate, flowers"
              aria-label="Search cards"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="filter-bar" role="group" aria-label="Filters">
            <FilterMenu
              name="Occasion"
              options={occasionOptions}
              value={isHoliday ? null : occasion}
              valueLabel={occasionLabel}
              onChange={(id) => (id || !isHoliday) && setOccasion(id)}
            />
            <FilterMenu
              name="Holiday"
              options={holidayOptions}
              value={isHoliday ? occasion : null}
              valueLabel={occasion === "holidays" ? "Holidays" : undefined}
              onChange={(id) => (id || isHoliday) && setOccasion(id)}
            />
            <FilterMenu name="Style" options={styleOptions} value={style} onChange={setStyle} />
            <FilterMenu name="For" options={recipientOptions} value={recipient} valueLabel={recipientLabel && `For ${recipientLabel.toLowerCase()}`} onChange={setRecipient} />
            <button
              type="button"
              className={`filter-btn filter-star ${favoritesOnly ? "active" : ""}`}
              aria-pressed={favoritesOnly}
              aria-label="Favorites"
              onClick={() => setFavoritesOnly((f) => !f)}
            >
              <i className={`bi ${favoritesOnly ? "bi-star-fill" : "bi-star"}`} aria-hidden="true" /> <span className="filter-star-label">Favorites</span>
            </button>
          </div>
          <p className="result-count">
            {matching.length === 1 ? "1 card" : `${matching.length} cards`}
          </p>
        </div>

        {matching.length === 0 && (
          <p className="text-muted small empty">
            {favoritesOnly && favorites.length === 0
              ? "Tap the star on a design to add it to your favorites."
              : "No cards match. Try another word or clear a filter."}
          </p>
        )}
        <div className="thumb-grid">
          {shown.map((d) => (
            <div className="tile" key={d.id}>
              <button type="button" className="thumb-button" onClick={() => {
                  chooseDesign(d.id);
                  // On a phone the card is too small to judge here: open it large.
                  if (window.matchMedia("(max-width: 767px)").matches) setPreviewOpen(true);
                }} aria-label={`Use design: ${d.name}`} aria-pressed={d.id === designId}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbUrl(d)} alt={d.name} loading="lazy" className={d.id === designId ? "selected" : ""} />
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
        {hasMore && <div ref={moreRef} className="load-more" aria-hidden="true" />}
      </section>

      {/* ---------- Phone: the chosen card and the way on ---------- */}
      {previewShown && design && (
        <div
          className="card-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview: ${design.name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false); // a tap outside the card closes it
          }}
          onTouchStart={(e) => {
            swipeStart.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (swipeStart.current === null) return;
            const dx = e.changedTouches[0].clientX - swipeStart.current;
            swipeStart.current = null;
            if (Math.abs(dx) > 40) stepPreview(dx < 0 ? 1 : -1);
          }}
        >
          <button type="button" className="lightbox-close" onClick={() => setPreviewOpen(false)} aria-label="Close preview">
            <i className="bi bi-x-lg" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="lightbox-card" src={imageUrl(design)} alt={design.name} />
          {matching.length > 1 && (
            <>
              <button type="button" ref={prevRef} className="lightbox-arrow prev" onClick={() => stepPreview(-1)} aria-label="Previous card">
                <i className="bi bi-chevron-left" />
              </button>
              <button type="button" ref={nextRef} className="lightbox-arrow next" onClick={() => stepPreview(1)} aria-label="Next card">
                <i className="bi bi-chevron-right" />
              </button>
            </>
          )}
          {/* The next and previous cards, loaded ahead so the arrows feel instant. */}
          {matching.length > 1 && previewIndex >= 0 && (
            <div hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(matching[(previewIndex + 1) % matching.length])} alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(matching[(previewIndex - 1 + matching.length) % matching.length])} alt="" />
            </div>
          )}
        </div>
      )}

      {step === "pick" && design && (
        <div className="pick-bar only-mobile">
          <button
            type="button"
            className="pick-bar-preview"
            onClick={() => setPreviewOpen((o) => !o)}
            aria-label={previewOpen ? "Close preview" : `Preview ${design.name} larger`}
            aria-expanded={previewOpen}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumbUrl(design)} alt="" />
            <i className={`bi ${previewOpen ? "bi-fullscreen-exit" : "bi-arrows-fullscreen"} expand-icon`} aria-hidden="true" />
          </button>
          <span className="name">{design.name}</span>
          <button type="button" className="btn btn-secondary" onClick={() => goTo("write")}>
            Write message <i className="bi bi-arrow-right" />
          </button>
        </div>
      )}
    </main>
  );
}
