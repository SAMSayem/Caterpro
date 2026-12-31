"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch, authClient } from "@/lib/auth";
import {
  ArrowUpRight,
  CalendarDays,
  ChefHat,
  CreditCard,
  LayoutDashboard,
  Package,
  Users,
  ClipboardList,
  Settings,
  ShieldCheck,
  LogOut,
} from "lucide-react";

type RecordItem = Record<string, any>;
const nav = {
  customer: [
    ["Overview", "/dashboard/customer", LayoutDashboard],
    ["Explore packages", "/dashboard/customer/packages", Package],
    ["My bookings", "/dashboard/customer/bookings", CalendarDays],
    ["Payment history", "/dashboard/customer/payments", CreditCard],
    ["Profile", "/dashboard/customer/profile", Settings],
  ],
  manager: [
    ["Overview", "/dashboard/manager", LayoutDashboard],
    ["My packages", "/dashboard/manager/packages", Package],
    ["Booking requests", "/dashboard/manager/bookings", ClipboardList],
    ["Events", "/dashboard/manager/events", CalendarDays],
    ["Payments", "/dashboard/manager/payments", CreditCard],
    ["Profile", "/dashboard/manager/profile", Settings],
  ],
  admin: [
    ["Overview", "/dashboard/admin", LayoutDashboard],
    ["Managers", "/dashboard/admin/managers", ChefHat],
    ["Customers", "/dashboard/admin/customers", Users],
    ["Packages", "/dashboard/admin/packages", Package],
    ["Categories", "/dashboard/admin/categories", Settings],
    ["Bookings", "/dashboard/admin/bookings", ClipboardList],
    ["Transactions", "/dashboard/admin/transactions", CreditCard],
    ["Compliance checklist", "/project-checklist", ShieldCheck],
  ],
} as const;
const endpointFor = (path: string, role: string) =>
  path.endsWith("/packages")
    ? role === "manager"
      ? "/manager/packages"
      : role === "admin"
        ? "/admin/packages"
        : "/packages"
    : path.endsWith("/bookings")
      ? role === "customer"
        ? "/bookings/mine"
        : role === "manager"
          ? "/manager/bookings"
          : "/admin/bookings"
      : path.endsWith("/events")
        ? "/manager/bookings"
        : path.endsWith("/payments")
          ? role === "customer"
            ? "/payments/mine"
            : "/manager/payments"
          : path.endsWith("/transactions")
            ? "/admin/transactions"
            : path.endsWith("/managers")
              ? "/admin/users?role=manager"
              : path.endsWith("/customers")
                ? "/admin/users?role=customer"
                : path.endsWith("/categories")
                  ? role === "admin"
                    ? "/admin/categories"
                    : "/categories"
                  : path.endsWith("/profile")
                    ? null
                    : null;

function RevenueTrendChart({ data }: { data: RecordItem[] }) {
  const values = data.map((entry) => Number(entry.revenue) || 0);
  const max = Math.max(...values, 1);
  const width = 640;
  const height = 210;
  const left = 34;
  const right = 18;
  const top = 18;
  const bottom = 34;
  const points = values.map((value, index) => {
    const x = left + (values.length <= 1 ? 0 : (index * (width - left - right)) / (values.length - 1));
    const y = top + (height - top - bottom) * (1 - value / max);
    return { x, y, value, label: String(data[index]?._id || "") };
  });
  const polyline = points.map((point) => `${point.x},${point.y}`).join(" ");
  return (
    <div style={{ width: "100%", overflow: "hidden" }}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Monthly revenue trend" style={{ display: "block", width: "100%", minHeight: 180 }}>
        {[0, 1, 2, 3].map((tick) => {
          const y = top + ((height - top - bottom) * tick) / 3;
          return <line key={tick} x1={left} x2={width - right} y1={y} y2={y} stroke="#e8ebe5" strokeDasharray="4 5" />;
        })}
        {points.length > 1 && <polyline points={polyline} fill="none" stroke="#315d49" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />}
        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle cx={point.x} cy={point.y} r="5" fill="#fff" stroke="#315d49" strokeWidth="3" />
            <text x={point.x} y={height - 10} textAnchor="middle" fill="#778078" fontSize="11">{point.label}</text>
            <title>{`${point.label}: ৳${point.value.toLocaleString()}`}</title>
          </g>
        ))}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", color: "#657168", fontSize: 12 }}>
        <span>Verified payment revenue</span>
        <strong style={{ color: "#203b2e" }}>Peak: ৳{Math.max(...values, 0).toLocaleString()}</strong>
      </div>
    </div>
  );
}

function BookingStatusChart({ data }: { data: RecordItem[] }) {
  const palette = ["#315d49", "#c99c55", "#9aaf9d", "#b96d4c", "#71858a", "#d8c7a5"];
  const total = data.reduce((sum, entry) => sum + (Number(entry.count) || 0), 0);
  let cursor = 0;
  const segments = data.map((entry, index) => {
    const value = Number(entry.count) || 0;
    const from = total ? (cursor / total) * 100 : 0;
    cursor += value;
    const to = total ? (cursor / total) * 100 : 0;
    return `${palette[index % palette.length]} ${from}% ${to}%`;
  });
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(112px, 150px) minmax(0, 1fr)", alignItems: "center", gap: 22, padding: "12px 0" }}>
      <div aria-label={`Total ${total} bookings`} role="img" style={{ width: "min(36vw, 145px)", aspectRatio: "1", borderRadius: "50%", background: total ? `conic-gradient(${segments.join(", ")})` : "#edf0eb", display: "grid", placeItems: "center", position: "relative" }}>
        <div style={{ width: "66%", height: "66%", borderRadius: "50%", background: "#fff", display: "grid", placeContent: "center", textAlign: "center" }}>
          <strong style={{ fontSize: 25, color: "#1f3027", lineHeight: 1.1 }}>{total}</strong>
          <span style={{ fontSize: 10, color: "#7a827b" }}>Bookings</span>
        </div>
      </div>
      <div style={{ display: "grid", gap: 11 }}>
        {data.map((entry, index) => (
          <div key={String(entry._id)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, fontSize: 12 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, color: "#626e65" }}>
              <i style={{ width: 9, height: 9, borderRadius: 3, background: palette[index % palette.length], flex: "0 0 auto" }} />
              {entry._id}
            </span>
            <strong style={{ color: "#26372d" }}>{Number(entry.count) || 0}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardWorkspace({
  role,
  section = "overview",
}: {
  role: "customer" | "manager" | "admin";
  section?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [items, setItems] = useState<RecordItem[]>([]);
  const [notifications, setNotifications] = useState<RecordItem[]>([]);
  const [stats, setStats] = useState<RecordItem>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingPackage, setEditingPackage] = useState<RecordItem | null>(null);
  const [filterSearch, setFilterSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [eventDateFilter, setEventDateFilter] = useState("");
  const [transactionStatusFilter, setTransactionStatusFilter] = useState("all");
  const [managerFilter, setManagerFilter] = useState("");
  const [packageCategoryFilter, setPackageCategoryFilter] = useState("all");
  const [managerOptions, setManagerOptions] = useState<RecordItem[]>([]);
  const [expandedId, setExpandedId] = useState("");
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }
    const actualRole = (session.user as any).role || "customer";
    if (actualRole !== role) {
      router.replace(
        actualRole === "admin"
          ? "/dashboard/admin"
          : actualRole === "manager"
            ? "/dashboard/manager"
            : "/dashboard/customer",
      );
      return;
    }
    let alive = true;
    const load = async () => {
      setLoading(true);
      try {
        const nr = await apiFetch("/notifications/mine");
        const nd = await nr.json();
        if (alive) setNotifications(nd.items || []);
        let ep = endpointFor(pathname, role);
        if (
          role === "admin" &&
          (pathname.endsWith("/bookings") ||
            pathname.endsWith("/packages") ||
            pathname.endsWith("/managers"))
        ) {
          const managersResponse = await apiFetch("/admin/users?role=manager");
          const managersData = await managersResponse.json();
          if (alive) setManagerOptions(managersData.items || []);
        }
        if (ep && role === "admin") {
          const query = new URLSearchParams();
          if (filterSearch.trim()) query.set("search", filterSearch.trim());
          if (pathname.endsWith("/bookings")) {
            if (bookingStatusFilter)
              query.set("bookingStatus", bookingStatusFilter);
            if (paymentStatusFilter)
              query.set("paymentStatus", paymentStatusFilter);
            if (eventDateFilter) query.set("eventDate", eventDateFilter);
            if (managerFilter) query.set("managerId", managerFilter);
          }
          if (pathname.endsWith("/packages")) {
            if (packageCategoryFilter !== "all")
              query.set("category", packageCategoryFilter);
            if (managerFilter) query.set("managerId", managerFilter);
          }
          if (
            pathname.endsWith("/transactions") &&
            transactionStatusFilter !== "all"
          )
            query.set("status", transactionStatusFilter);
          if (query.size)
            ep += `${ep.includes("?") ? "&" : "?"}${query.toString()}`;
        }
        if (ep) {
          const r = await apiFetch(ep);
          const d = await r.json();
          if (!r.ok) throw new Error(d.message || "Unable to load data");
          if (alive)
            setItems(
              d.items || (d.user ? [d.user] : d.booking ? [d.booking] : []),
            );
        }
        if (pathname === `/dashboard/${role}`) {
          const r = await apiFetch(
            role === "manager"
              ? "/manager/analytics"
              : role === "admin"
                ? "/admin/analytics"
                : "/bookings/mine",
          );
          const d = await r.json();
          if (alive) {
            setStats({
              ...d.stats,
              monthlyRevenue: d.monthlyRevenue || [],
              statusDistribution: d.statusDistribution || [],
              managerBookings: d.managerBookings || [],
            });
            if (role === "customer") setItems(d.items || []);
            else {
              const recent = await apiFetch(
                role === "manager" ? "/manager/bookings" : "/admin/bookings",
              );
              const recentData = await recent.json();
              if (alive) setItems((recentData.items || []).slice(0, 8));
            }
          }
        }
      } catch (e) {
        if (alive)
          setError(
            e instanceof Error ? e.message : "Unable to load dashboard data.",
          );
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    return () => {
      alive = false;
    };
  }, [
    pathname,
    role,
    isPending,
    session,
    router,
    filterSearch,
    bookingStatusFilter,
    paymentStatusFilter,
    eventDateFilter,
    transactionStatusFilter,
    managerFilter,
    packageCategoryFilter,
  ]);
  const base = `/dashboard/${role}`;
  const title = nav[role].find((n) => n[1] === pathname)?.[0] || "Overview";
  const money = (v: number) => `৳${Number(v || 0).toLocaleString()}`;
  async function changeStatus(id: string, status: string) {
    try {
      const r = await apiFetch(`/manager/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message);
      setNotice(`Booking updated to ${status}.`);
      setItems((old) => old.map((x) => (x._id === id ? d.booking : x)));
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Update failed.");
    }
  }
  async function cancelBooking(id: string) {
    try {
      const r = await apiFetch(`/bookings/${id}/cancel`, { method: "PATCH" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message);
      setItems((old) => old.map((x) => (x._id === id ? d.booking : x)));
      setNotice("Booking cancelled.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Cancellation failed.");
    }
  }
  async function pay(id: string) {
    try {
      const r = await apiFetch(`/payments/initiate/${id}`, { method: "POST" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message);
      window.location.href = d.paymentUrl;
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Unable to start payment.");
    }
  }
  const isOverview = pathname === base;
  return (
    <main className="dashboard-page">
      <aside className="dash-side">
        <Link href="/" className="dash-logo">
          CATER<span>PRO</span>
        </Link>
        <span className="eyebrow">{role.toUpperCase()} SPACE</span>
        {nav[role].map(([label, href, Icon]) => (
          <Link
            key={href}
            href={href}
            className={pathname === href ? "dash-active" : ""}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
        <div className="dash-help">
          Need a hand?
          <br />
          <Link href="/contact">
            Talk to our team <ArrowUpRight size={13} />
          </Link>
        </div>
        <button
          className="dash-logout"
          onClick={async () => {
            await authClient.signOut();
            router.push("/");
            router.refresh();
          }}
        >
          <LogOut size={16} /> Sign out
        </button>
      </aside>
      <section className="dash-main">
        <div className="dash-top">
          <div>
            <span className="eyebrow">CATERPRO / {role.toUpperCase()}</span>
            <h1>{title}</h1>
          </div>
          <Link href="/packages" className="button button-dark">
            Explore services <ArrowUpRight size={16} />
          </Link>
        </div>
        <p className="dash-welcome">
          Welcome{session?.user?.name ? `, ${session.user.name}` : ""}. Manage
          your{" "}
          {role === "customer"
            ? "events and bookings"
            : role === "manager"
              ? "catering business"
              : "platform"}{" "}
          from here.
        </p>
        {notice && (
          <p className="dashboard-toast" role="status">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="notice-banner">
            {error}
          </p>
        )}
        {notifications.some((n) => !n.readAt) && (
          <section className="notification-list">
            <h3>Notifications</h3>
            {notifications
              .filter((n) => !n.readAt)
              .slice(0, 4)
              .map((n) => (
                <p key={n._id}>
                  <b>{n.title}</b> — {n.message}
                  <button
                    onClick={async () => {
                      await apiFetch(`/notifications/${n._id}/read`, {
                        method: "PATCH",
                      });
                      setNotifications((old) =>
                        old.map((x) =>
                          x._id === n._id
                            ? { ...x, readAt: new Date().toISOString() }
                            : x,
                        ),
                      );
                    }}
                  >
                    Mark read
                  </button>
                </p>
              ))}
          </section>
        )}
        {isOverview && (
          <div className="stat-grid">
            {(role === "customer"
              ? [
                  ["Total bookings", items.length],
                  [
                    "Pending requests",
                    items.filter((x) => x.bookingStatus === "Pending").length,
                  ],
                  [
                    "Confirmed bookings",
                    items.filter((x) =>
                      ["Confirmed", "Preparation", "In Progress"].includes(
                        x.bookingStatus,
                      ),
                    ).length,
                  ],
                  [
                    "Completed events",
                    items.filter((x) => x.bookingStatus === "Completed").length,
                  ],
                  [
                    "Total paid",
                    money(
                      items
                        .filter((x) => x.paymentStatus === "Paid")
                        .reduce((a, x) => a + (x.totalAmount || 0), 0),
                    ),
                  ],
                ]
              : role === "manager"
                ? [
                    ["Packages", stats.totalPackages],
                    ["Booking requests", stats.totalBookings],
                    ["Confirmed", stats.confirmed],
                    ["Completed", stats.completed],
                    ["Revenue received", money(stats.totalRevenueReceived)],
                    ["Successful transactions", stats.successfulTransactions],
                    ["Awaiting payment", stats.awaitingPayment],
                  ]
                : [
                    ["Customers", stats.customers],
                    ["Managers", stats.managers],
                    ["Packages", stats.packages],
                    ["Bookings", stats.bookings],
                    ["Completed events", stats.completed],
                    ["Revenue received", money(stats.revenue)],
                  ]
            ).map(([label, value]) => (
              <div className="stat-card" key={String(label)}>
                <span>{label}</span>
                <b>{value ?? "—"}</b>
                <LayoutDashboard size={18} />
              </div>
            ))}
          </div>
        )}
        {isOverview && (role === "manager" || role === "admin") && (
          <div className="analytics-grid">
            <section className="analytics-panel">
              <div className="dash-section-head">
                <h2>Revenue trend</h2>
                <span>Last 6 months · BDT</span>
              </div>
              {(stats.monthlyRevenue || []).length === 0 ? (
                <p className="analytics-empty">Revenue activity will appear here after verified payments.</p>
              ) : (
                <RevenueTrendChart data={stats.monthlyRevenue} />
              )}
            </section>
            <section className="analytics-panel">
              <div className="dash-section-head">
                <h2>Booking overview</h2>
                <span>All-time distribution</span>
              </div>
              {(stats.statusDistribution || []).length === 0 ? (
                <p className="analytics-empty">Booking activity will appear here.</p>
              ) : (
                <BookingStatusChart data={stats.statusDistribution} />
              )}
            </section>
            {role === "admin" && (
              <section className="analytics-panel analytics-manager-panel">
                <div className="dash-section-head">
                  <h2>Manager performance</h2>
                  <span>Top 10 by bookings</span>
                </div>
                {(stats.managerBookings || []).length === 0 ? (
                  <p className="analytics-empty">Manager booking data will appear here.</p>
                ) : (
                  <div className="analytics-status-list">
                    {stats.managerBookings.map((entry: RecordItem) => {
                      const maxBookings = Math.max(...stats.managerBookings.map((v: RecordItem) => Number(v.bookingCount) || 0), 1);
                      const count = Number(entry.bookingCount) || 0;
                      return (
                        <div key={entry._id} style={{ display: "grid", gap: 7 }}>
                          <span>{entry.businessName || entry.managerName || entry._id}</span>
                          <b>{count} bookings</b>
                          <i style={{ display: "block", width: "100%", height: 7, borderRadius: 20, background: "#edf0eb", overflow: "hidden" }}>
                            <span style={{ display: "block", width: `${(count / maxBookings) * 100}%`, height: "100%", borderRadius: 20, background: "#315d49" }} />
                          </i>
                          <small>{entry.completedEvents} completed · ৳{Number(entry.revenueReceived || 0).toLocaleString()} received</small>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
            {role === "manager" && (stats.packagePerformance || []).length > 0 && (
              <section className="analytics-panel analytics-manager-panel">
                <div className="dash-section-head">
                  <h2>Package performance</h2>
                  <span>Bookings by package</span>
                </div>
                <div className="analytics-status-list">
                  {stats.packagePerformance.map((entry: RecordItem) => (
                    <div key={String(entry._id)}>
                      <span>{entry.packageName || entry.name || entry._id}</span>
                      <b>{Number(entry.bookingCount || entry.count || 0)} bookings</b>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
        {role === "manager" && pathname.endsWith("/packages") && (
          <PackageCreate
            onCreated={(item) => setItems((old) => [item, ...old])}
          />
        )}
        {editingPackage && pathname.endsWith("/packages") && (
          <PackageEditor
            key={editingPackage._id}
            initial={editingPackage}
            endpoint={
              role === "manager"
                ? `/manager/packages/${editingPackage._id}`
                : `/admin/packages/${editingPackage._id}`
            }
            onCancel={() => setEditingPackage(null)}
            onSaved={(item) => {
              setItems((old) =>
                old.map((row) => (row._id === item._id ? item : row)),
              );
              setEditingPackage(null);
              setNotice("Package details and menu updated.");
            }}
          />
        )}
        {role === "admin" && pathname.endsWith("/categories") && (
          <CategoryCreate
            onCreated={(item) => setItems((old) => [item, ...old])}
          />
        )}
        {role === "admin" &&
          (pathname.endsWith("/bookings") ||
            pathname.endsWith("/customers") ||
            pathname.endsWith("/managers") ||
            pathname.endsWith("/packages") ||
            pathname.endsWith("/transactions")) && (
            <div className="admin-filter-bar">
              <input
                aria-label="Search records"
                placeholder={
                  pathname.endsWith("/bookings")
                    ? "Search customer, package or event"
                    : pathname.endsWith("/transactions")
                      ? "Search transaction ID or customer"
                      : pathname.endsWith("/packages")
                        ? "Search package name"
                        : "Search name or email"
                }
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
              />
              {pathname.endsWith("/packages") && (
                <>
                  <select
                    aria-label="Package category"
                    value={packageCategoryFilter}
                    onChange={(e) => setPackageCategoryFilter(e.target.value)}
                  >
                    <option value="all">All categories</option>
                    {[
                      "Wedding Catering",
                      "Corporate Catering",
                      "Birthday Party Catering",
                      "Outdoor Event Catering",
                      "Family Gathering Catering",
                    ].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter packages by manager"
                    value={managerFilter}
                    onChange={(e) => setManagerFilter(e.target.value)}
                  >
                    <option value="">All managers</option>
                    {managerOptions.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name || m.email}
                      </option>
                    ))}
                  </select>
                </>
              )}
              {pathname.endsWith("/bookings") && (
                <>
                  <select
                    aria-label="Filter bookings by manager"
                    value={managerFilter}
                    onChange={(e) => setManagerFilter(e.target.value)}
                  >
                    <option value="">All managers</option>
                    {managerOptions.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name || m.email}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Booking status"
                    value={bookingStatusFilter}
                    onChange={(e) => setBookingStatusFilter(e.target.value)}
                  >
                    <option value="">All booking statuses</option>
                    {[
                      "Pending",
                      "Confirmed",
                      "Rejected",
                      "Cancelled",
                      "Preparation",
                      "In Progress",
                      "Completed",
                    ].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Payment status"
                    value={paymentStatusFilter}
                    onChange={(e) => setPaymentStatusFilter(e.target.value)}
                  >
                    <option value="">All payment statuses</option>
                    {["Pending", "Paid", "Failed", "Refunded"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    aria-label="Event date"
                    value={eventDateFilter}
                    onChange={(e) => setEventDateFilter(e.target.value)}
                  />
                </>
              )}
              {pathname.endsWith("/transactions") && (
                <select
                  aria-label="Transaction status"
                  value={transactionStatusFilter}
                  onChange={(e) => setTransactionStatusFilter(e.target.value)}
                >
                  <option value="all">All transactions</option>
                  {["Pending", "Paid", "Failed", "Refunded"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={() => {
                  setFilterSearch("");
                  setBookingStatusFilter("");
                  setPaymentStatusFilter("");
                  setEventDateFilter("");
                  setTransactionStatusFilter("all");
                  setManagerFilter("");
                  setPackageCategoryFilter("all");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        {(role === "customer" || role === "manager") &&
          pathname.endsWith("/profile") && <ProfileEditor role={role} />}
        {!pathname.endsWith("/profile") &&
          (loading ? (
            <div className="empty-state">Loading your information…</div>
          ) : (
            <>
              <div className="dash-section-head">
                <h2>{isOverview ? "Recent activity" : title}</h2>
                <span>{items.length} records</span>
              </div>
              {items.length === 0 ? (
                <div className="empty-state">
                  Nothing here yet.{" "}
                  {role === "customer"
                    ? "Explore packages to plan your first gathering."
                    : "New activity will appear here when available."}
                  <p>
                    <Link href="/packages">Browse catering packages</Link>
                  </p>
                </div>
              ) : (
                <div className="booking-table">
                  <div className="booking-row booking-head">
                    <span>DETAILS</span>
                    <span>DATE / CATEGORY</span>
                    <span>AMOUNT</span>
                    <span>STATUS / ACTION</span>
                  </div>
                  {items.map((x, i) => (
                    <div className="booking-row" key={x._id || x.id || i}>
                      <span>
                        <b>
                          {x.packageName ||
                            x.packageSnapshot?.name ||
                            x.name ||
                            x.customerName ||
                            x.email ||
                            x.transactionId ||
                            "Record"}
                        </b>
                        <small>
                          {x.eventType ||
                            x.customerName ||
                            x.customerEmail ||
                            x.category ||
                            x.businessName ||
                            x.email ||
                            x.gateway ||
                            ""}
                        </small>
                      </span>
                      <span>
                        {x.eventDate
                          ? new Date(x.eventDate).toLocaleDateString()
                          : x.createdAt
                            ? new Date(x.createdAt).toLocaleDateString()
                            : "—"}
                        <small>
                          {x.location ||
                            x.managerBusiness ||
                            x.managerName ||
                            ""}
                        </small>
                      </span>
                      <span>
                        {money(
                          x.totalAmount ?? x.amount ?? x.pricePerPerson ?? 0,
                        )}
                      </span>
                      <span>
                        <em className="status">
                          {x.bookingStatus || x.status || x.role || "Active"}
                        </em>
                        <div className="row-actions">
                          {role === "customer" &&
                            x.bookingStatus === "Pending" && (
                              <button onClick={() => cancelBooking(x._id)}>
                                Cancel
                              </button>
                            )}
                          {role === "customer" &&
                            x.bookingStatus === "Completed" &&
                            x.paymentStatus !== "Paid" && (
                              <button onClick={() => pay(x._id)}>
                                Pay now
                              </button>
                            )}
                          {role === "manager" &&
                            x.bookingStatus === "Pending" && (
                              <>
                                <button
                                  onClick={() =>
                                    changeStatus(x._id, "Confirmed")
                                  }
                                >
                                  Accept
                                </button>
                                <button
                                  onClick={() =>
                                    changeStatus(x._id, "Rejected")
                                  }
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          {role === "manager" &&
                            x.bookingStatus === "Confirmed" && (
                              <button
                                onClick={() =>
                                  changeStatus(x._id, "Preparation")
                                }
                              >
                                Start preparation
                              </button>
                            )}
                          {role === "manager" &&
                            x.bookingStatus === "Preparation" && (
                              <button
                                onClick={() =>
                                  changeStatus(x._id, "In Progress")
                                }
                              >
                                In progress
                              </button>
                            )}
                          {role === "manager" &&
                            x.bookingStatus === "In Progress" && (
                              <button
                                onClick={() => changeStatus(x._id, "Completed")}
                              >
                                Complete event
                              </button>
                            )}
                          {role === "customer" &&
                            pathname.endsWith("/packages") && (
                              <Link href={`/packages/${x._id}`}>
                                View package
                              </Link>
                            )}
                          {role === "customer" && x.bookingStatus && (
                            <Link
                              href={`/dashboard/customer/bookings/${x._id}`}
                            >
                              Details
                            </Link>
                          )}
                          {role === "manager" &&
                            pathname.endsWith("/packages") && (
                              <>
                                <button onClick={() => setEditingPackage(x)}>
                                  Edit package & menu
                                </button>
                                <button
                                  onClick={async () => {
                                    if (
                                      !window.confirm(
                                        "Delete/archive this package?",
                                      )
                                    )
                                      return;
                                    const r = await apiFetch(
                                      `/manager/packages/${x._id}`,
                                      { method: "DELETE" },
                                    );
                                    const d = await r.json();
                                    setNotice(r.ok ? d.message : d.message);
                                    if (r.ok)
                                      setItems((old) =>
                                        old.filter((y) => y._id !== x._id),
                                      );
                                  }}
                                >
                                  Delete
                                </button>
                              </>
                            )}{" "}
                          {role === "admin" &&
                            pathname.endsWith("/packages") && (
                              <>
                                <button onClick={() => setEditingPackage(x)}>
                                  Edit details & menu
                                </button>
                                <button
                                  onClick={async () => {
                                    const r = await apiFetch(
                                      `/admin/packages/${x._id}/visibility`,
                                      {
                                        method: "PATCH",
                                        body: JSON.stringify({
                                          published: !x.published,
                                        }),
                                      },
                                    );
                                    const d = await r.json();
                                    setNotice(
                                      r.ok
                                        ? "Package visibility updated."
                                        : d.message,
                                    );
                                    if (r.ok)
                                      setItems((old) =>
                                        old.map((y) =>
                                          y._id === x._id ? d.item : y,
                                        ),
                                      );
                                  }}
                                >
                                  {x.published ? "Unpublish" : "Publish"}
                                </button>
                              </>
                            )}
                          {role === "admin" &&
                            pathname.endsWith("/categories") && (
                              <>
                                <button
                                  onClick={async () => {
                                    const name = window.prompt(
                                      "Category name",
                                      x.name,
                                    );
                                    if (!name) return;
                                    const description = window.prompt(
                                      "Category description",
                                      x.description || "",
                                    );
                                    if (description === null) return;
                                    const image = window.prompt(
                                      "Category image URL",
                                      x.image || "",
                                    );
                                    if (image === null) return;
                                    const icon = window.prompt(
                                      "Category icon or emoji",
                                      x.icon || "",
                                    );
                                    if (icon === null) return;
                                    const r = await apiFetch(
                                      `/admin/categories/${x._id}`,
                                      {
                                        method: "PATCH",
                                        body: JSON.stringify({
                                          name,
                                          description,
                                          image,
                                          icon,
                                        }),
                                      },
                                    );
                                    const d = await r.json();
                                    setNotice(
                                      r.ok ? "Category updated." : d.message,
                                    );
                                    if (r.ok)
                                      setItems((old) =>
                                        old.map((y) =>
                                          y._id === x._id ? d.item : y,
                                        ),
                                      );
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={async () => {
                                    if (
                                      !window.confirm("Delete this category?")
                                    )
                                      return;
                                    const r = await apiFetch(
                                      `/admin/categories/${x._id}`,
                                      { method: "DELETE" },
                                    );
                                    const d = await r.json();
                                    setNotice(r.ok ? d.message : d.message);
                                    if (r.ok)
                                      setItems((old) =>
                                        old.filter((y) => y._id !== x._id),
                                      );
                                  }}
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          {role === "admin" && x.role && (
                            <>
                              <select
                                aria-label={`Role for ${x.name || x.email}`}
                                value={x.role}
                                onChange={async (event) => {
                                  const nextRole = event.target.value;
                                  const r = await apiFetch(
                                    `/admin/users/${x._id}/role`,
                                    {
                                      method: "PATCH",
                                      body: JSON.stringify({ role: nextRole }),
                                    },
                                  );
                                  const d = await r.json();
                                  setNotice(
                                    r.ok ? "User role updated." : d.message,
                                  );
                                  if (r.ok)
                                    setItems((old) =>
                                      old.map((user) =>
                                        user._id === x._id
                                          ? { ...user, role: nextRole }
                                          : user,
                                      ),
                                    );
                                }}
                              >
                                <option value="customer">Customer</option>
                                <option value="manager">
                                  Catering Manager
                                </option>
                                <option value="admin">Admin</option>
                              </select>
                              <button
                                onClick={async () => {
                                  const r = await apiFetch(
                                    `/admin/users/${x._id}/active`,
                                    {
                                      method: "PATCH",
                                      body: JSON.stringify({
                                        active: x.isActive === false,
                                      }),
                                    },
                                  );
                                  const d = await r.json();
                                  setNotice(
                                    r.ok
                                      ? "Account status updated."
                                      : d.message,
                                  );
                                }}
                              >
                                {" "}
                                {x.isActive === false
                                  ? "Activate"
                                  : "Deactivate"}{" "}
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            className="record-details-toggle"
                            onClick={() =>
                              setExpandedId(
                                expandedId === String(x._id || i)
                                  ? ""
                                  : String(x._id || i),
                              )
                            }
                          >
                            {expandedId === String(x._id || i)
                              ? "Hide details"
                              : "View details"}
                          </button>
                          {expandedId === String(x._id || i) && (
                            <div className="record-details">
                              {x.eventType && (
                                <p>
                                  <b>Event:</b> {x.eventType}
                                </p>
                              )}
                              {x.customerName && (
                                <p>
                                  <b>Customer:</b> {x.customerName} ·{" "}
                                  {x.customerEmail || ""}
                                </p>
                              )}
                              {x.location && (
                                <p>
                                  <b>Location:</b> {x.location}
                                </p>
                              )}
                              {x.guestCount && (
                                <p>
                                  <b>Guests:</b> {x.guestCount}
                                </p>
                              )}
                              {(x.pricePerPerson ||
                                x.packageSnapshot?.pricePerPerson) && (
                                <p>
                                  <b>Price per person:</b>{" "}
                                  {money(
                                    x.pricePerPerson ||
                                      x.packageSnapshot?.pricePerPerson,
                                  )}
                                </p>
                              )}
                              {x.specialInstructions && (
                                <p>
                                  <b>Special instructions:</b>{" "}
                                  {x.specialInstructions}
                                </p>
                              )}
                              {x.transactionId && (
                                <p>
                                  <b>Transaction:</b> {x.transactionId} ·{" "}
                                  {x.gateway || "Gateway"}
                                </p>
                              )}
                              {x.managerBusiness && (
                                <p>
                                  <b>Business:</b> {x.managerBusiness}
                                </p>
                              )}
                              {x.businessName && (
                                <p>
                                  <b>Business:</b> {x.businessName}
                                </p>
                              )}
                              {x.businessAddress && (
                                <p>
                                  <b>Address:</b> {x.businessAddress}
                                </p>
                              )}
                              {x.phone && (
                                <p>
                                  <b>Phone:</b> {x.phone}
                                </p>
                              )}
                              {x.businessDescription && (
                                <p>
                                  <b>About:</b> {x.businessDescription}
                                </p>
                              )}
                              {(
                                x.menuItems ||
                                x.packageSnapshot?.menuItems ||
                                []
                              ).length > 0 && (
                                <p>
                                  <b>Included menu:</b>{" "}
                                  {(
                                    x.menuItems ||
                                    x.packageSnapshot?.menuItems ||
                                    []
                                  )
                                    .map((menu: RecordItem) => menu.name)
                                    .filter(Boolean)
                                    .join(", ")}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ))}
      </section>
    </main>
  );
}
type MenuDraft = {
  name: string;
  description: string;
  category: string;
  image: string;
};
const emptyMenuItem = (): MenuDraft => ({
  name: "",
  description: "",
  category: "Main Course",
  image: "",
});

function PackageCreate({ onCreated }: { onCreated: (x: RecordItem) => void }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "Wedding Catering",
    image: "",
    pricePerPerson: "",
    minGuests: "",
    additionalInfo: "",
  });
  const [menuItems, setMenuItems] = useState<MenuDraft[]>([emptyMenuItem()]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const updateMenu = (index: number, key: keyof MenuDraft, value: string) =>
    setMenuItems((old) =>
      old.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const cleanMenu = menuItems
        .filter((item) => item.name.trim())
        .map((item) => ({ ...item, name: item.name.trim() }));
      if (!cleanMenu.length) throw new Error("Add at least one menu item.");
      const r = await apiFetch("/manager/packages", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          pricePerPerson: Number(form.pricePerPerson),
          minGuests: Number(form.minGuests),
          menuItems: cleanMenu,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Could not create package.");
      onCreated(d.item);
      setMessage("Package created successfully.");
      setForm({
        name: "",
        description: "",
        category: "Wedding Catering",
        image: "",
        pricePerPerson: "",
        minGuests: "",
        additionalInfo: "",
      });
      setMenuItems([emptyMenuItem()]);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not create package.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="inline-create-form package-builder-form" onSubmit={submit}>
      <h3>Create a catering package</h3>
      <input
        placeholder="Package name"
        required
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <select
        required
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
      >
        <option>Wedding Catering</option>
        <option>Corporate Catering</option>
        <option>Birthday Party Catering</option>
        <option>Outdoor Event Catering</option>
        <option>Family Gathering Catering</option>
      </select>
      <textarea
        placeholder="Package description"
        required
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />
      <input
        placeholder="Package image URL"
        value={form.image}
        onChange={(e) => setForm({ ...form, image: e.target.value })}
      />
      <input
        type="number"
        min="1"
        placeholder="Price per person (BDT)"
        required
        value={form.pricePerPerson}
        onChange={(e) => setForm({ ...form, pricePerPerson: e.target.value })}
      />
      <input
        type="number"
        min="1"
        step="1"
        placeholder="Minimum guest count"
        required
        value={form.minGuests}
        onChange={(e) => setForm({ ...form, minGuests: e.target.value })}
      />
      <textarea
        placeholder="Additional package information"
        value={form.additionalInfo}
        onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })}
      />
      <div className="package-menu-editor">
        <div className="package-menu-heading">
          <h4>Included menu items</h4>
          <button
            type="button"
            onClick={() => setMenuItems((old) => [...old, emptyMenuItem()])}
          >
            ＋ Add menu item
          </button>
        </div>
        {menuItems.map((item, index) => (
          <fieldset className="package-menu-row" key={index}>
            <legend>Menu item {index + 1}</legend>
            <input
              placeholder="Food item name"
              required
              value={item.name}
              onChange={(e) => updateMenu(index, "name", e.target.value)}
            />
            <select
              value={item.category}
              onChange={(e) => updateMenu(index, "category", e.target.value)}
            >
              <option>Appetizer</option>
              <option>Main Course</option>
              <option>Sides</option>
              <option>Dessert</option>
              <option>Beverage</option>
              <option>Other</option>
            </select>
            <input
              placeholder="Item image URL (optional)"
              value={item.image}
              onChange={(e) => updateMenu(index, "image", e.target.value)}
            />
            <textarea
              placeholder="Short description"
              value={item.description}
              onChange={(e) => updateMenu(index, "description", e.target.value)}
            />
            {menuItems.length > 1 && (
              <button
                type="button"
                className="remove-menu-item"
                onClick={() =>
                  setMenuItems((old) => old.filter((_, i) => i !== index))
                }
              >
                Remove item
              </button>
            )}
          </fieldset>
        ))}
      </div>
      <button className="button button-dark" disabled={busy}>
        {busy ? "Saving package…" : "Create package"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

function PackageEditor({
  initial,
  endpoint,
  onCancel,
  onSaved,
}: {
  initial: RecordItem;
  endpoint: string;
  onCancel: () => void;
  onSaved: (item: RecordItem) => void;
}) {
  const [form, setForm] = useState({
    name: initial.name || "",
    description: initial.description || "",
    category: initial.category || "Wedding Catering",
    image: initial.image || "",
    pricePerPerson: String(initial.pricePerPerson || ""),
    minGuests: String(initial.minGuests || ""),
    additionalInfo: initial.additionalInfo || "",
  });
  const [menuItems, setMenuItems] = useState<MenuDraft[]>(
    Array.isArray(initial.menuItems)
      ? initial.menuItems.map((item: RecordItem) => ({
          name: item.name || "",
          description: item.description || "",
          category: item.category || "Main Course",
          image: item.image || "",
        }))
      : [],
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const updateMenu = (index: number, key: keyof MenuDraft, value: string) =>
    setMenuItems((old) =>
      old.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const cleanMenu = menuItems
        .filter((item) => item.name.trim())
        .map((item) => ({ ...item, name: item.name.trim() }));
      if (!cleanMenu.length)
        throw new Error("A package must contain at least one menu item.");
      const r = await apiFetch(endpoint, {
        method: "PATCH",
        body: JSON.stringify({
          ...form,
          pricePerPerson: Number(form.pricePerPerson),
          minGuests: Number(form.minGuests),
          menuItems: cleanMenu,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Could not update package.");
      onSaved(d.item);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not update package.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="inline-create-form package-builder-form package-edit-form"
      onSubmit={submit}
    >
      <div className="package-editor-title">
        <h3>Edit package and included menu</h3>
        <button type="button" onClick={onCancel}>
          Close
        </button>
      </div>
      <input
        placeholder="Package name"
        required
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <select
        required
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
      >
        <option>Wedding Catering</option>
        <option>Corporate Catering</option>
        <option>Birthday Party Catering</option>
        <option>Outdoor Event Catering</option>
        <option>Family Gathering Catering</option>
      </select>
      <textarea
        placeholder="Package description"
        required
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />
      <input
        placeholder="Package image URL"
        value={form.image}
        onChange={(e) => setForm({ ...form, image: e.target.value })}
      />
      <input
        type="number"
        min="1"
        required
        placeholder="Price per person"
        value={form.pricePerPerson}
        onChange={(e) => setForm({ ...form, pricePerPerson: e.target.value })}
      />
      <input
        type="number"
        min="1"
        step="1"
        required
        placeholder="Minimum guests"
        value={form.minGuests}
        onChange={(e) => setForm({ ...form, minGuests: e.target.value })}
      />
      <textarea
        placeholder="Additional information"
        value={form.additionalInfo}
        onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })}
      />
      <div className="package-menu-editor">
        <div className="package-menu-heading">
          <h4>Included menu items</h4>
          <button
            type="button"
            onClick={() => setMenuItems((old) => [...old, emptyMenuItem()])}
          >
            ＋ Add menu item
          </button>
        </div>
        {menuItems.map((item, index) => (
          <fieldset className="package-menu-row" key={index}>
            <legend>Menu item {index + 1}</legend>
            <input
              placeholder="Food item name"
              required
              value={item.name}
              onChange={(e) => updateMenu(index, "name", e.target.value)}
            />
            <select
              value={item.category}
              onChange={(e) => updateMenu(index, "category", e.target.value)}
            >
              <option>Appetizer</option>
              <option>Main Course</option>
              <option>Sides</option>
              <option>Dessert</option>
              <option>Beverage</option>
              <option>Other</option>
            </select>
            <input
              placeholder="Item image URL (optional)"
              value={item.image}
              onChange={(e) => updateMenu(index, "image", e.target.value)}
            />
            <textarea
              placeholder="Short description"
              value={item.description}
              onChange={(e) => updateMenu(index, "description", e.target.value)}
            />
            <button
              type="button"
              className="remove-menu-item"
              onClick={() =>
                setMenuItems((old) => old.filter((_, i) => i !== index))
              }
            >
              Remove item
            </button>
          </fieldset>
        ))}
      </div>
      <button className="button button-dark" disabled={busy}>
        {busy ? "Saving changes…" : "Save package changes"}
      </button>
      {message && <p role="alert">{message}</p>}
    </form>
  );
}
function CategoryCreate({ onCreated }: { onCreated: (x: RecordItem) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [icon, setIcon] = useState("");
  const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await apiFetch("/admin/categories", {
      method: "POST",
      body: JSON.stringify({ name, description, image, icon }),
    });
    const d = await r.json();
    if (!r.ok) {
      setMessage(d.message);
      return;
    }
    onCreated(d.item);
    setName("");
    setDescription("");
    setImage("");
    setIcon("");
    setMessage("Category created.");
  }
  return (
    <form className="inline-create-form" onSubmit={submit}>
      <h3>Add category</h3>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Category name"
        required
      />
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description"
      />
      <input
        value={image}
        onChange={(e) => setImage(e.target.value)}
        placeholder="Category image URL (optional)"
      />
      <input
        value={icon}
        onChange={(e) => setIcon(e.target.value)}
        placeholder="Icon name or emoji (optional)"
      />
      <button className="button button-dark">Add category</button>
      {message && <p>{message}</p>}
    </form>
  );
}
function ProfileEditor({ role }: { role: "customer" | "manager" }) {
  const { data: session } = authClient.useSession();
  const [name, setName] = useState(session?.user?.name || "");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");
  const [businessImage, setBusinessImage] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    apiFetch("/profile")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.message || "Unable to load profile.");
        if (active) {
          const user = data.user || {};
          setName(user.name || "");
          setPhone(user.phone || "");
          setImage(user.image || "");
          setBusinessName(user.businessName || "");
          setBusinessDescription(user.businessDescription || "");
          setBusinessAddress(user.businessAddress || "");
          setBusinessImage(user.businessImage || "");
        }
      })
      .catch(
        (error) =>
          active &&
          setMessage(
            error instanceof Error ? error.message : "Unable to load profile.",
          ),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);
  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const payload =
        role === "manager"
          ? {
              name,
              phone,
              image,
              businessName,
              businessDescription,
              businessAddress,
              businessImage,
            }
          : { name, phone, image };
      const response = await apiFetch("/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Unable to update profile.");
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to update profile.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="inline-create-form profile-editor-form" onSubmit={save}>
      <h3>
        {role === "manager"
          ? "Business and personal profile"
          : "Account profile"}
      </h3>
      <p>{session?.user?.email}</p>
      {loading ? (
        <p>Loading your profile…</p>
      ) : (
        <>
          <label>
            Display name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>
          <label>
            Contact number
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Phone number"
            />
          </label>
          <label>
            Personal profile image URL
            <input
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://…"
            />
          </label>
          {role === "manager" && (
            <>
              <label>
                Business name
                <input
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="Business name"
                />
              </label>
              <label>
                Business address
                <input
                  value={businessAddress}
                  onChange={(event) => setBusinessAddress(event.target.value)}
                  placeholder="Business address"
                />
              </label>
              <label>
                Business image URL
                <input
                  value={businessImage}
                  onChange={(event) => setBusinessImage(event.target.value)}
                  placeholder="https://…"
                />
              </label>
              <label>
                Business description
                <textarea
                  value={businessDescription}
                  onChange={(event) =>
                    setBusinessDescription(event.target.value)
                  }
                  placeholder="Describe your catering business"
                />
              </label>
            </>
          )}
          <button className="button button-dark" disabled={busy}>
            {busy ? "Saving…" : "Save profile"}
          </button>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </form>
  );
}
