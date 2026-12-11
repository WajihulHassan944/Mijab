"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { IClose, IInstagram } from "@/components/admin/AIcons";
import { Toggle } from "@/components/admin/UI";
import { api, ApiAdminReview, ApiError, InstagramReviewInput, tokenStore } from "@/lib/api";

const MAX_BODY = 1000;

/** Today as YYYY-MM-DD in the admin's own timezone (what a date input expects). */
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

type FormState = Required<InstagramReviewInput>;

function blank(): FormState {
  return { name: "", city: "", products: [], rating: 5, body: "", showSource: true, sourceUrl: "", status: "approved", receivedAt: today() };
}

function fromReview(r: ApiAdminReview): FormState {
  const d = new Date(r.createdAt);
  const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { name: r.name, city: r.city, products: r.products, rating: r.rating, body: r.body, showSource: r.showSource, sourceUrl: r.sourceUrl, status: r.status, receivedAt: local };
}

/**
 * Add or edit a review received on Instagram. Shown as a modal over the
 * Reviews page; `review` set means edit.
 */
export default function InstagramReviewForm({
  review,
  products,
  onClose,
  onSaved,
}: {
  review: ApiAdminReview | null;
  products: { name: string; active: boolean }[];
  onClose: () => void;
  onSaved: (review: ApiAdminReview) => void;
}) {
  const editing = review !== null;
  const [f, setF] = useState<FormState>(() => (review ? fromReview(review) : blank()));
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const firstField = useRef<HTMLInputElement>(null);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((cur) => ({ ...cur, [k]: v }));
  const toggleProduct = (name: string) =>
    set("products", f.products.includes(name) ? f.products.filter((p) => p !== name) : [...f.products, name]);

  // Latest close handler, so the mount-only effect below never goes stale.
  const closeRef = useRef(onClose);
  const savingRef = useRef(saving);
  useEffect(() => {
    closeRef.current = onClose;
    savingRef.current = saving;
  });

  // On open: focus the first field, lock page scroll, and close on Escape.
  useEffect(() => {
    firstField.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !savingRef.current && closeRef.current();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, []);

  function validate(): string[] {
    const errs: string[] = [];
    if (!f.name.trim()) errs.push("Add the customer's name or Instagram handle.");
    if (f.body.trim().length < 3) errs.push("Add the review text.");
    if (f.body.length > MAX_BODY) errs.push(`Keep the review under ${MAX_BODY} characters.`);
    if (f.sourceUrl.trim() && !/^https?:\/\/\S+$/i.test(f.sourceUrl.trim())) errs.push("The post link should start with https://");
    if (!f.receivedAt) errs.push("Choose the date you received the review.");
    else if (f.receivedAt > today()) errs.push("The date can't be in the future.");
    return errs;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (errs.length) return;
    const token = tokenStore.getAdmin();
    if (!token) return setErrors(["Your session has expired. Please sign in again."]);

    const body: InstagramReviewInput = { ...f, name: f.name.trim(), city: f.city.trim(), body: f.body.trim(), sourceUrl: f.sourceUrl.trim() };
    // Only send a date when it means something: a new review received today is
    // dated "now" (so it sorts correctly), and an edit keeps its exact time
    // unless the date was actually changed.
    const originalDate = review ? fromReview(review).receivedAt : today();
    if (body.receivedAt === originalDate) delete body.receivedAt;
    setSaving(true);
    try {
      const saved = editing ? await api.admin.reviews.update(token, review.id, body) : await api.admin.reviews.create(token, body);
      onSaved(saved);
    } catch (err) {
      setErrors(err instanceof ApiError && err.details?.length ? err.details : [err instanceof Error ? err.message : "Couldn't save the review. Please try again."]);
      setSaving(false);
    }
  }

  const known = new Set(products.map((p) => p.name));
  // Keep products already on the review visible even if since renamed/removed from the catalog.
  const productOptions = [...products, ...f.products.filter((n) => !known.has(n)).map((name) => ({ name, active: false }))];

  return (
    <div className="ig-modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <form className="ig-panel acard" role="dialog" aria-modal="true" aria-labelledby="ig-title" onSubmit={submit} noValidate>
        <header className="ig-head">
          <div>
            <span className="ig-kicker"><IInstagram size={14} /> Instagram review</span>
            <h2 id="ig-title">{editing ? "Edit review" : "Add a review from Instagram"}</h2>
          </div>
          <button type="button" className="ig-x" onClick={onClose} aria-label="Close" disabled={saving}><IClose size={18} /></button>
        </header>

        <div className="ig-body agrid">
          <div className="agrid c2">
            <div className="afield">
              <label className="alabel" htmlFor="ig-name">Customer name *</label>
              <input id="ig-name" ref={firstField} className="ain" maxLength={80} placeholder="e.g. Ayesha K. or @ayesha.k" value={f.name} onChange={(e) => set("name", e.target.value)} />
            </div>
            <div className="afield">
              <label className="alabel" htmlFor="ig-city">City (optional)</label>
              <input id="ig-city" className="ain" maxLength={60} placeholder="e.g. Lahore" value={f.city} onChange={(e) => set("city", e.target.value)} />
            </div>
          </div>

          <div className="afield">
            <span className="alabel" id="ig-rating-l">Rating *</span>
            <div className="ig-stars" role="radiogroup" aria-labelledby="ig-rating-l">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={f.rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} className={n <= f.rating ? "on" : ""} onClick={() => set("rating", n)}>
                  ★
                </button>
              ))}
              <small>{f.rating} of 5</small>
            </div>
          </div>

          <div className="afield">
            <label className="alabel" htmlFor="ig-body">Review *</label>
            <textarea id="ig-body" className="ata" rows={4} maxLength={MAX_BODY} placeholder="Paste or type what the customer wrote" value={f.body} onChange={(e) => set("body", e.target.value)} />
            <small className="inline-note ig-count">{f.body.length}/{MAX_BODY}</small>
          </div>

          <div className="afield">
            <span className="alabel">Products reviewed</span>
            <div className="ig-chips">
              {productOptions.map((p) => (
                <label key={p.name} className={`ig-chip${f.products.includes(p.name) ? " on" : ""}`}>
                  <input type="checkbox" checked={f.products.includes(p.name)} onChange={() => toggleProduct(p.name)} />
                  {p.name}
                  {!p.active && <small> (inactive)</small>}
                </label>
              ))}
              {productOptions.length === 0 && <small className="inline-note">Loading products…</small>}
            </div>
            <small className="inline-note">Tagged products show the review on their product page and count toward their star rating.</small>
          </div>

          <div className="agrid c2">
            <div className="afield">
              <label className="alabel" htmlFor="ig-date">Date received *</label>
              <input id="ig-date" type="date" className="ain" max={today()} value={f.receivedAt} onChange={(e) => set("receivedAt", e.target.value)} />
            </div>
            <div className="afield">
              <label className="alabel" htmlFor="ig-url">Link to post or comment (optional)</label>
              <input id="ig-url" type="url" className="ain" inputMode="url" placeholder="https://www.instagram.com/p/…" value={f.sourceUrl} onChange={(e) => set("sourceUrl", e.target.value)} />
            </div>
          </div>
          <small className="inline-note" style={{ marginTop: -8 }}>The link is for your records only and is never shown on the website.</small>

          <div className="ig-settings">
            <div className="setrow">
              <div>
                <b>Show &ldquo;From Instagram&rdquo; label</b>
                <small>{f.showSource ? "The review carries a small Instagram badge on the website." : "The review looks exactly like any other customer review."}</small>
              </div>
              <Toggle on={f.showSource} onChange={(v) => set("showSource", v)} label="Show From Instagram label" />
            </div>
            {!editing && (
              <div className="setrow">
                <div>
                  <b>Publish now</b>
                  <small>{f.status === "approved" ? "Goes live on the website as soon as you save." : "Saved as pending — approve it from the list when ready."}</small>
                </div>
                <Toggle on={f.status === "approved"} onChange={(v) => set("status", v ? "approved" : "pending")} label="Publish now" />
              </div>
            )}
          </div>

          <div className="afield">
            <span className="alabel">Preview</span>
            <figure className="ig-preview">
              <div className="ig-preview-stars" aria-hidden>{"★".repeat(f.rating)}<span>{"★".repeat(5 - f.rating)}</span></div>
              <blockquote>&ldquo;{f.body.trim() || "The review text appears here."}&rdquo;</blockquote>
              <figcaption>
                — {f.name.trim() || "Customer name"}{f.city.trim() ? `, ${f.city.trim()}` : ""}
                {f.showSource && <span className="ig-badge"><IInstagram size={12} /> From Instagram</span>}
              </figcaption>
            </figure>
          </div>

          {errors.length > 0 && (
            <div className="err-text" role="alert">
              {errors.map((e) => <div key={e}>{e}</div>)}
            </div>
          )}
        </div>

        <footer className="ig-foot">
          <button type="button" className="abtn ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="abtn" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : f.status === "approved" ? "Publish review" : "Save as pending"}</button>
        </footer>
      </form>
    </div>
  );
}
