"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type CateringPackage = {
  _id: string;
  name: string;
  description: string;
  category: string;
  image?: string;
  pricePerPerson: number;
  minGuests: number;
};
const API = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");
export default function Packages() {
  const [items, setItems] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<{ _id: string; name: string }[]>(
    [],
  );
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get(
      "category",
    );
    if (requested) {
      setCategory(requested);
      setPage(1);
    }
    fetch(`${API}/categories`)
      .then((r) => r.json())
      .then((d) => {
        const available = d.items || [];
        if (
          requested &&
          !available.some((item: { name: string }) => item.name === requested)
        )
          available.push({ _id: `requested-${requested}`, name: requested });
        setCategories(available);
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    const q = new URLSearchParams({
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      page: String(page),
      limit: "9",
    });
    fetch(`${API}/packages?${q}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Unable to load catering packages.");
        return r.json();
      })
      .then((d) => {
        if (active) {
          setItems(d.items || []);
          setTotal(d.pagination?.total || 0);
          setPages(d.pagination?.pages || 1);
          setError("");
        }
      })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [search, category, minPrice, maxPrice, sort, page]);
  const clear = () => {
    setSearch("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };
  return (
    <main className="inner-page">
      <section className="page-hero packages-hero">
        <div className="packages-hero-copy">
          <span className="eyebrow">CURATED FOR THE OCCASION</span>
          <h1>
            Find your kind
            <br />
            of <em>gathering.</em>
          </h1>
          <p>
            Distinctive menus and thoughtful hospitality, designed around the
            moments worth celebrating.
          </p>
          <span className="packages-hero-note">
            <span /> MADE TO BRING PEOPLE TOGETHER
          </span>
        </div>
        <div
          className="packages-hero-image"
          role="img"
          aria-label="A beautifully styled catering table with seasonal food"
        >
          <div className="packages-image-tag">
            THE ART OF SHARING <ArrowUpRight size={14} />
          </div>
        </div>
      </section>
      <section className="section-pad package-section">
        <div className="filterbar">
          <div>
            <span className="eyebrow">THE COLLECTION</span>
            <h2>
              Our experiences <small>({total})</small>
            </h2>
          </div>
          <div className="filter-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search experiences"
              aria-label="Search packages"
            />
          </div>
        </div>
        <div className="package-filters">
          <select
            value={category}
            onChange={(e) => {
              setPage(1);
              setCategory(e.target.value);
            }}
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            placeholder="Min ৳ / guest"
            value={minPrice}
            onChange={(e) => {
              setPage(1);
              setMinPrice(e.target.value);
            }}
          />
          <input
            type="number"
            min="0"
            placeholder="Max ৳ / guest"
            value={maxPrice}
            onChange={(e) => {
              setPage(1);
              setMaxPrice(e.target.value);
            }}
          />
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
          <button className="filter-button" onClick={clear}>
            <SlidersHorizontal size={16} /> Clear filters
          </button>
        </div>
        {loading ? (
          <div className="empty-state">Loading catering experiences…</div>
        ) : error ? (
          <div className="empty-state" role="alert">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            No packages match your filters. Try clearing your search.
          </div>
        ) : (
          <div className="package-grid">
            {items.map((item) => (
              <Link
                className="package-card"
                href={`/packages/${item._id}`}
                key={item._id}
              >
                <div
                  className="package-img"
                  style={{
                    backgroundImage: `url(${item.image || "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80"})`,
                  }}
                />
                <div className="package-meta">
                  <span>{item.category}</span>
                  <span>৳{item.pricePerPerson.toLocaleString()} / guest</span>
                </div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <small>Minimum {item.minGuests} guests</small>
                <span className="package-link">
                  Explore experience <ArrowUpRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        )}
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            <ChevronLeft size={16} /> Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </section>
    </main>
  );
}
