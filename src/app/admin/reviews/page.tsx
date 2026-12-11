"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ICheck, IClose, IEdit, IExt, IInstagram, IPlus, ITrash } from "@/components/admin/AIcons";
import { PageHeader, Toggle } from "@/components/admin/UI";
import { longDate } from "@/lib/admin-data";
import { useAdmin } from "@/lib/admin-store";
import { api, ApiAdminReview, ReviewStatus, tokenStore } from "@/lib/api";
import InstagramReviewForm from "./InstagramReviewForm";

type Filter = ReviewStatus | "instagram" | "all";
const PILL: Record<ReviewStatus, string> = { pending: "warn", approved: "ok", rejected: "off" };
const LABEL: Record<ReviewStatus, string> = { pending: "Pending", approved: "On website", rejected: "Hidden" };

const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);
const sortNewest = (list: ApiAdminReview[]) => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export default function ReviewsPage() {
  const { products } = useAdmin();
  const [reviews, setReviews] = useState<ApiAdminReview[] | null>(null);
  const [filter, setFilter] = useState<Filter>("pending");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // undefined: closed · null: adding · review: editing it
  const [form, setForm] = useState<ApiAdminReview | null | undefined>(undefined);

  const load = useCallback(() => {
    const token = tokenStore.getAdmin();
    if (!token) return;
    api.admin.reviews
      .list(token)
      .then(setReviews)
      .catch(() => setError("Couldn't load reviews. Refresh to try again."));
  }, []);

  useEffect(load, [load]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const replace = (updated: ApiAdminReview) => setReviews((cur) => cur?.map((r) => (r.id === updated.id ? updated : r)) ?? null);

  function update(id: string, patch: { status?: ReviewStatus; showSource?: boolean }) {
    const token = tokenStore.getAdmin();
    if (!token) return;
    setError("");
    const req = patch.showSource === undefined ? api.admin.reviews.setStatus(token, id, patch.status!) : api.admin.reviews.update(token, id, patch);
    req.then(replace).catch(() => setError("Couldn't update that review. Please try again."));
  }

  function remove(id: string) {
    const token = tokenStore.getAdmin();
    if (!token || !confirm("Delete this review permanently?")) return;
    api.admin.reviews
      .remove(token, id)
      .then(() => setReviews((cur) => cur?.filter((r) => r.id !== id) ?? null))
      .catch(() => setError("Couldn't delete that review. Please try again."));
  }

  function saved(review: ApiAdminReview) {
    const isNew = form === null;
    setReviews((cur) => sortNewest(isNew ? [review, ...(cur ?? [])] : (cur ?? []).map((r) => (r.id === review.id ? review : r))));
    setForm(undefined);
    setNotice(isNew ? (review.status === "approved" ? "Review published to the website." : "Review saved as pending.") : "Review updated.");
    if (isNew) setFilter(review.status === "approved" ? "instagram" : "pending");
  }

  const all = reviews ?? [];
  const count = (s: ReviewStatus) => all.filter((r) => r.status === s).length;
  const instagramCount = all.filter((r) => r.source === "instagram").length;
  const list = filter === "all" ? all : filter === "instagram" ? all.filter((r) => r.source === "instagram") : all.filter((r) => r.status === filter);
  const productOptions = products.map((p) => ({ name: p.name, active: p.active })).sort((a, b) => Number(b.active) - Number(a.active));

  return (
    <>
      <PageHeader title="Reviews" sub={`${count("pending")} awaiting approval · only approved reviews appear on the website`}>
        <button className="abtn" onClick={() => setForm(null)}><IPlus size={15} /> Add Instagram review</button>
      </PageHeader>

      <div className="tabs-a rv-tabs">
        <button className={filter === "pending" ? "on" : ""} onClick={() => setFilter("pending")}>Pending<small>{count("pending")}</small></button>
        <button className={filter === "approved" ? "on" : ""} onClick={() => setFilter("approved")}>Approved<small>{count("approved")}</small></button>
        <button className={filter === "rejected" ? "on" : ""} onClick={() => setFilter("rejected")}>Hidden<small>{count("rejected")}</small></button>
        <button className={filter === "instagram" ? "on" : ""} onClick={() => setFilter("instagram")}>Instagram<small>{instagramCount}</small></button>
        <button className={filter === "all" ? "on" : ""} onClick={() => setFilter("all")}>All<small>{all.length}</small></button>
      </div>

      {error && <div className="err-text" role="alert" style={{ marginBottom: 16 }}>{error}</div>}
      {notice && <div className="rv-notice" role="status"><ICheck size={15} /> {notice}</div>}

      <div className="rv-list">
        {reviews === null && !error && <div className="empty-a">Loading reviews…</div>}
        {reviews !== null && list.length === 0 && (
          <div className="empty-a">
            {filter === "pending" ? "No reviews waiting for approval." : filter === "instagram" ? "No Instagram reviews yet." : "Nothing here yet."}
            <br />
            <small className="inline-note">
              {filter === "instagram"
                ? "Got a nice message or comment on Instagram? Use “Add Instagram review” to put it on the website."
                : "Customers can review an order once it’s marked delivered. The delivery email includes a review link."}
            </small>
          </div>
        )}
        {list.map((r) => {
          const ig = r.source === "instagram";
          return (
            <article key={r.id} className="acard rv-item">
              <div className="rv-top">
                <div>
                  <div className="rv-stars" aria-label={`${r.rating} out of 5 stars`}>{stars(r.rating)}</div>
                  <b>{r.name}</b>
                  <small className="inline-note">
                    {r.city && `${r.city} · `}
                    {ig ? (
                      <>
                        <span className="rv-src"><IInstagram size={12} /> Added from Instagram</span>
                        {r.sourceUrl && <> · <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="rv-link">View post <IExt size={11} /></a></>}
                      </>
                    ) : (
                      r.orderId && <Link href={`/admin/orders/${r.orderId}`} style={{ textDecoration: "underline" }}>{r.orderId}</Link>
                    )}
                    {" · "}{longDate(r.createdAt)}
                  </small>
                </div>
                <span className={`pill ${PILL[r.status]}`}>{LABEL[r.status]}</span>
              </div>
              <p className="rv-body">{r.body}</p>
              {r.products.length > 0 && <small className="inline-note">{ig ? "Products" : "Purchased"}: {r.products.join(", ")}</small>}
              {ig && (
                <div className="rv-label">
                  <Toggle on={r.showSource} onChange={(v) => update(r.id, { showSource: v })} label={`Show From Instagram label on ${r.name}'s review`} />
                  <span>
                    <b>“From Instagram” label</b>
                    <small>{r.showSource ? "Shown on the website" : "Not shown — looks like any other review"}</small>
                  </span>
                </div>
              )}
              <div className="rv-actions">
                {r.status !== "approved" && <button className="abtn sm" onClick={() => update(r.id, { status: "approved" })}><ICheck size={14} /> {ig ? "Publish" : "Approve"}</button>}
                {r.status !== "rejected" && <button className="abtn ghost sm" onClick={() => update(r.id, { status: "rejected" })}><IClose size={14} /> {r.status === "approved" ? "Hide from website" : "Reject"}</button>}
                {ig && <button className="abtn ghost sm" onClick={() => setForm(r)}><IEdit size={14} /> Edit</button>}
                <button className="abtn danger sm" onClick={() => remove(r.id)}><ITrash size={14} /> Delete</button>
              </div>
            </article>
          );
        })}
      </div>

      {form !== undefined && <InstagramReviewForm review={form} products={productOptions} onClose={() => setForm(undefined)} onSaved={saved} />}
    </>
  );
}
