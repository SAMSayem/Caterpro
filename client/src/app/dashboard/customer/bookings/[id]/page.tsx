"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/auth";
import {
  ArrowLeft,
  CreditCard,
  CalendarDays,
  MapPin,
  Users,
  CheckCircle2,
} from "lucide-react";

type BookingRecord = Record<string, any>;
export default function BookingDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [transactions, setTransactions] = useState<BookingRecord[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([apiFetch(`/bookings/${id}`), apiFetch("/payments/mine")])
      .then(async ([bookingResponse, paymentResponse]) => {
        const bookingData = await bookingResponse.json();
        if (!bookingResponse.ok)
          throw new Error(
            bookingData.message || "Unable to load this booking.",
          );
        const paymentData = paymentResponse.ok
          ? await paymentResponse.json()
          : { items: [] };
        if (active) {
          setBooking(bookingData.booking);
          setTransactions(
            (paymentData.items || []).filter(
              (item: BookingRecord) => String(item.bookingId) === String(id),
            ),
          );
        }
      })
      .catch(
        (reason) =>
          active &&
          setError(
            reason instanceof Error
              ? reason.message
              : "Unable to load booking.",
          ),
      );
    return () => {
      active = false;
    };
  }, [id]);

  async function cancelBooking() {
    if (!window.confirm("Cancel this pending booking request?")) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await apiFetch(`/bookings/${id}/cancel`, {
        method: "PATCH",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setBooking(data.booking);
      setNotice("Your booking request has been cancelled.");
    } catch (reason) {
      setNotice(
        reason instanceof Error ? reason.message : "Cancellation failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function payNow() {
    setBusy(true);
    setNotice("");
    try {
      const response = await apiFetch(`/payments/initiate/${id}`, {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      window.location.href = data.paymentUrl;
    } catch (reason) {
      setNotice(
        reason instanceof Error ? reason.message : "Unable to start payment.",
      );
      setBusy(false);
    }
  }

  async function submitReview(event: FormEvent) {
    event.preventDefault();
    setReviewMessage("");
    try {
      const response = await apiFetch("/reviews", {
        method: "POST",
        body: JSON.stringify({ bookingId: id, rating, comment }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setReviewMessage("Thank you for sharing your experience.");
    } catch (reason) {
      setReviewMessage(
        reason instanceof Error
          ? reason.message
          : "Could not submit your review.",
      );
    }
  }

  if (error)
    return (
      <main className="inner-page empty-state" role="alert">
        {error}
        <p>
          <Link href="/dashboard/customer/bookings">Back to bookings</Link>
        </p>
      </main>
    );
  if (!booking)
    return (
      <main className="inner-page empty-state" aria-live="polite">
        Loading your booking details…
      </main>
    );
  const snapshot = booking.packageSnapshot || {};
  const canPay =
    booking.bookingStatus === "Completed" && booking.paymentStatus !== "Paid";
  return (
    <main className="inner-page booking-detail-page booking-record-page">
      <Link href="/dashboard/customer/bookings" className="booking-back">
        <ArrowLeft size={15} /> My bookings
      </Link>
      <span className="eyebrow">CATERPRO / BOOKING DETAILS</span>
      <h1>{snapshot.name || "Your catering booking"}</h1>
      <p className="booking-detail-intro">
        Your event information, service progress and payment status in one
        place.
      </p>
      {notice && (
        <p className="notice-banner" role="status">
          {notice}
        </p>
      )}
      <div className="booking-detail-grid">
        {[
          ["Event type", booking.eventType, CalendarDays],
          [
            "Event date",
            new Date(booking.eventDate).toLocaleString(),
            CalendarDays,
          ],
          ["Location", booking.location, MapPin],
          ["Guests", booking.guestCount, Users],
          [
            "Price per person",
            `৳${Number(booking.pricePerPerson).toLocaleString()}`,
            CreditCard,
          ],
          [
            "Total amount",
            `৳${Number(booking.totalAmount).toLocaleString()}`,
            CreditCard,
          ],
          ["Booking status", booking.bookingStatus, CheckCircle2],
          ["Payment status", booking.paymentStatus, CreditCard],
        ].map(([label, value, Icon]: any) => (
          <div className="stat-card" key={label}>
            <span>{label}</span>
            <b>{value}</b>
            <Icon size={17} />
          </div>
        ))}
      </div>
      <section className="booking-record-section">
        <div className="dash-section-head">
          <h2>Included menu</h2>
          <span>{snapshot.menuItems?.length || 0} items</span>
        </div>
        {snapshot.menuItems?.length ? (
          <div className="menu-detail-grid">
            {snapshot.menuItems.map((menu: BookingRecord, index: number) => (
              <article key={menu._id || `${menu.name}-${index}`}>
                {menu.image && <img src={menu.image} alt={menu.name} />}
                <span className="eyebrow">{menu.category || "MENU ITEM"}</span>
                <h3>{menu.name}</h3>
                <p>
                  {menu.description ||
                    "Included in your selected catering package."}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-state">
            Menu information was not saved with this booking.
          </p>
        )}
      </section>
      <section className="booking-record-section booking-progress-section">
        <div className="dash-section-head">
          <h2>Service progress</h2>
          <span>{booking.bookingStatus}</span>
        </div>
        <ol className="booking-timeline">
          {(booking.statusHistory || []).map(
            (step: BookingRecord, index: number) => (
              <li key={`${step.status}-${step.at || index}`}>
                <span className="booking-timeline-dot" />
                <div>
                  <strong>{step.status}</strong>
                  <small>
                    {step.at
                      ? new Date(step.at).toLocaleString()
                      : "Status updated"}
                  </small>
                  {step.note && <p>{step.note}</p>}
                </div>
              </li>
            ),
          )}
        </ol>
        {booking.specialInstructions && (
          <div className="booking-special-notes">
            <strong>Special instructions</strong>
            <p>{booking.specialInstructions}</p>
          </div>
        )}
      </section>
      <section className="booking-record-section payment-record-section">
        <div className="dash-section-head">
          <h2>Payment</h2>
          <span>{booking.paymentStatus}</span>
        </div>
        <p>
          Payment is due only after the catering service has been marked
          Completed. The full amount is paid in one transaction.
        </p>
        {canPay && (
          <button
            className="button button-dark"
            disabled={busy}
            onClick={payNow}
          >
            {busy ? "Connecting to payment…" : "Pay full amount now"}{" "}
            <CreditCard size={16} />
          </button>
        )}
        {booking.paymentStatus === "Paid" && (
          <p className="payment-success">
            <CheckCircle2 size={17} /> Payment verified. Thank you!
          </p>
        )}
        {transactions.length > 0 && (
          <div className="booking-transactions">
            {transactions.map((tx: BookingRecord) => (
              <div key={tx._id}>
                <span>
                  {tx.gateway || "Payment gateway"} · {tx.transactionId}
                </span>
                <strong>
                  {tx.status} · ৳{Number(tx.amount || 0).toLocaleString()}
                </strong>
              </div>
            ))}
          </div>
        )}
        {booking.bookingStatus === "Pending" && (
          <button
            className="booking-cancel-button"
            disabled={busy}
            onClick={cancelBooking}
          >
            Cancel pending request
          </button>
        )}
      </section>
      {booking.bookingStatus === "Completed" && (
        <form
          className="inline-create-form booking-review-form"
          onSubmit={submitReview}
        >
          <h2>Share your experience</h2>
          <label>
            Rating
            <select
              value={rating}
              onChange={(event) => setRating(Number(event.target.value))}
            >
              <option value={5}>5 — Excellent</option>
              <option value={4}>4 — Very good</option>
              <option value={3}>3 — Good</option>
              <option value={2}>2 — Fair</option>
              <option value={1}>1 — Poor</option>
            </select>
          </label>
          <label>
            Your review
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              required
              maxLength={1500}
            />
          </label>
          <button className="button button-dark">Submit review</button>
          {reviewMessage && <p role="status">{reviewMessage}</p>}
        </form>
      )}
    </main>
  );
}
