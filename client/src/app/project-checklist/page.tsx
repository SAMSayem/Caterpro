"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardCheck, ExternalLink } from "lucide-react";

type CheckItem = { id: string; label: string; implemented: boolean; verification: string };
type CheckGroup = { title: string; items: CheckItem[] };

const groups: CheckGroup[] = [
  { title: "Public website and design", items: [
    { id: "home", label: "Homepage, public navigation, About and Contact pages", implemented: true, verification: "Review desktop and mobile layouts." },
    { id: "featured", label: "Featured packages are fetched from the API", implemented: true, verification: "Requires packages in MongoDB to display real cards." },
    { id: "favourites", label: "Customer Favourites category tabs and responsive cards", implemented: true, verification: "Visual layout and filtering are implemented; review on real devices." },
    { id: "watermark", label: "Mint-leaf watermark used as a subtle page texture", implemented: true, verification: "Check contrast and image loading on deployed pages." },
    { id: "motion", label: "Framer Motion section reveals and route transitions", implemented: true, verification: "Test navigation and reduced-motion accessibility." },
    { id: "footer", label: "Footer navigation, contact details, social links and newsletter UI", implemented: true, verification: "Newsletter is UI-only as required." },
  ]},
  { title: "Authentication and access control", items: [
    { id: "betterauth", label: "BetterAuth email/password and MongoDB adapter configuration", implemented: true, verification: "Requires valid MongoDB and BetterAuth environment values." },
    { id: "google", label: "Google sign-in configuration", implemented: true, verification: "Requires valid Google OAuth client credentials and callback URLs." },
    { id: "jwt", label: "JWT plugin and Express JWKS token verification", implemented: true, verification: "Must be tested with a live BetterAuth session and deployed origin." },
    { id: "roles", label: "Customer, Manager and Admin role middleware", implemented: true, verification: "Test every protected API using all three roles." },
    { id: "ownership", label: "Booking and package ownership checks", implemented: true, verification: "Attempt cross-user and cross-manager resource access." },
    { id: "refresh", label: "Private dashboard session persistence on refresh", implemented: true, verification: "Must be verified in a browser with production cookies and domains." },
  ]},
  { title: "Packages and booking workflow", items: [
    { id: "search", label: "Backend package search, category/price filters, sorting and pagination", implemented: true, verification: "Test combined filters, invalid ranges and page boundaries." },
    { id: "menu", label: "Package details and embedded menu item data", implemented: true, verification: "Verify menu images, descriptions and categories using real records." },
    { id: "crud", label: "Manager package create, update and archive endpoints", implemented: true, verification: "Test CRUD with a manager account and historical bookings." },
    { id: "booking", label: "Customer booking request and server-side total calculation", implemented: true, verification: "Try changing price/total in the browser request; server must ignore it." },
    { id: "states", label: "Pending → Confirmed → Preparation → In Progress → Completed workflow", implemented: true, verification: "Test allowed and disallowed status transitions." },
    { id: "cancel", label: "Customer can cancel pending requests only", implemented: true, verification: "Try cancelling confirmed and completed bookings." },
  ]},
  { title: "Payments, AI and analytics", items: [
    { id: "payafter", label: "Payment initiation restricted to completed bookings", implemented: true, verification: "Requires SSLCommerz sandbox credentials and callback URL." },
    { id: "verify", label: "Server-side SSLCommerz amount, currency and transaction verification", implemented: true, verification: "Complete sandbox success, failure and cancellation flows." },
    { id: "duplicate", label: "Duplicate payment prevention and transaction records", implemented: true, verification: "Test repeated initiation and repeated gateway callbacks." },
    { id: "assistant", label: "Gemini assistant uses published package data as grounding", implemented: true, verification: "Requires GEMINI_API_KEY; test budget/guest recommendations." },
    { id: "analytics", label: "MongoDB aggregation for manager and admin dashboard statistics", implemented: true, verification: "Compare aggregates against known test records." },
    { id: "awaiting", label: "Completed bookings awaiting payment are separately identifiable", implemented: true, verification: "Verify manager payment dashboard with unpaid completed bookings." },
  ]},
  { title: "Production and submission checks", items: [
    { id: "env", label: "Environment examples supplied and secrets excluded from source archive", implemented: true, verification: "Set production values privately; never commit .env or .env.local." },
    { id: "health", label: "API health endpoint and user-friendly error/loading states", implemented: true, verification: "Check actual hosting health, logs and error boundaries." },
    { id: "build", label: "Frontend production build and TypeScript checks", implemented: false, verification: "Run npm ci and npm run build in client after dependencies install." },
    { id: "serverrun", label: "Backend startup and API integration tests", implemented: false, verification: "Run npm install and test with a reachable MongoDB instance." },
    { id: "deploy", label: "Production deployment, refresh routes, CORS and authentication", implemented: false, verification: "Requires owner hosting accounts, deployed URLs and credentials." },
    { id: "gateway", label: "End-to-end live payment verification", implemented: false, verification: "Requires SSLCommerz sandbox/live merchant credentials." },
    { id: "commits", label: "At least 20 meaningful client and 12 meaningful server commits", implemented: false, verification: "The uploaded ZIP has no Git history; create real commits in the original repositories." },
    { id: "readme", label: "README, project purpose, features, packages and submission links", implemented: true, verification: "Add final live URL and repository URLs after deployment." },
  ]},
];

export default function ProjectChecklistPage() {
  const initial = useMemo(() => Object.fromEntries(groups.flatMap(group => group.items.map(item => [item.id, item.implemented]))), []);
  const [checked, setChecked] = useState<Record<string, boolean>>(initial);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("caterpro-project-checklist-v1");
      if (saved) setChecked(current => ({ ...current, ...JSON.parse(saved) }));
    } catch { /* Keep the source-based defaults if browser storage is unavailable. */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem("caterpro-project-checklist-v1", JSON.stringify(checked)); } catch { /* Checklist remains usable without persistence. */ }
  }, [checked]);
  const all = groups.flatMap(group => group.items);
  const done = all.filter(item => checked[item.id]).length;
  return (
    <main className="inner-page checklist-page">
      <section className="page-hero">
        <span className="eyebrow">CATERPRO / DELIVERY REVIEW</span>
        <h1>Project <em>checklist.</em></h1>
        <p>Track the assignment requirements as they are implemented and verified. Items marked as implemented still need the verification noted beside them before final submission.</p>
      </section>
      <section className="section-pad checklist-content">
        <div className="checklist-summary">
          <div><span className="eyebrow">SOURCE IMPLEMENTATION TRACKER</span><h2>{done} <small>/ {all.length} items checked</small></h2></div>
          <div className="checklist-progress" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={all.length}><span style={{ width: `${(done / all.length) * 100}%` }} /></div>
        </div>
        <p className="checklist-note"><CheckCircle2 size={16}/> Pre-checked items have corresponding source implementation. Unchecked production checks require real credentials, deployment or Git history and cannot be honestly marked complete from a ZIP file alone.</p>
        {groups.map(group => (
          <section className="checklist-group" key={group.title}>
            <h2><ClipboardCheck size={19}/>{group.title}</h2>
            <div className="checklist-items">
              {group.items.map(item => (
                <label className="checklist-item" key={item.id}>
                  <input type="checkbox" checked={!!checked[item.id]} onChange={event => setChecked(current => ({ ...current, [item.id]: event.target.checked }))}/>
                  <span className="checklist-item-copy"><strong>{item.label}</strong><small>{item.verification}</small></span>
                </label>
              ))}
            </div>
          </section>
        ))}
        <div className="checklist-bottom"><Link href="/dashboard/admin">Open Admin Dashboard <ExternalLink size={15}/></Link><Link href="/packages">Browse catering packages <ExternalLink size={15}/></Link></div>
      </section>
    </main>
  );
}
