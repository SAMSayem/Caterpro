"use client";

import Link from "next/link";
import { FeaturedPackages } from "@/components/featured-packages";
import { Testimonials } from "@/components/testimonials";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  Star,
  Clock3,
  Plus,
  Minus,
  Leaf,
  CalendarDays,
  ChefHat,
  Utensils,
  CheckCircle2,
  Truck,
  Sparkles,
  ShieldCheck,
  WalletCards,
  CalendarCheck,
  BadgeCheck,
} from "lucide-react";

const images = {
  pasta:
    "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=90",
  soup: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=90",
  salad:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=90",
  dumplings:
    "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=90",
  chicken:
    "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=1000&q=90",
  noodles:
    "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=90",
  sushi:
    "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=90",
  brunch:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=90",
  chef: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=90",
  team: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=90",
  kitchen:
    "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1000&q=90",
  table:
    "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=90",
  delivery:
    "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1000&q=90",
  smoothie:
    "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=900&q=90",
};

const menuItems = [
  {
    name: "Garden Harvest Bowl",
    category: "SALAD",
    description: "Seasonal greens · vibrant flavours",
    image: images.salad,
    tag: "CUSTOM FAVOURITE",
  },
  {
    name: "Signature Pasta",
    category: "PASTA",
    description: "Hand-finished · chef selected",
    image: images.pasta,
    tag: "CHEF’S PICK",
  },
  {
    name: "Asian Sharing Plate",
    category: "SPECIAL",
    description: "A little something for everyone",
    image: images.dumplings,
    tag: "GUEST FAVOURITE",
  },
  {
    name: "Fresh Table Salad",
    category: "SALAD",
    description: "Bright, fresh and beautifully balanced",
    image: images.soup,
    tag: "FRESH DAILY",
  },
  {
    name: "Gathering Noodles",
    category: "PASTA",
    description: "A generous centrepiece for the table",
    image: images.noodles,
    tag: "POPULAR",
  },
  {
    name: "Sushi Celebration Set",
    category: "SPECIAL",
    description: "A colourful addition to your event",
    image: images.sushi,
    tag: "SIGNATURE",
  },
  {
    name: "Seasonal Brunch Board",
    category: "SPECIAL",
    description: "Made for slow, memorable mornings",
    image: images.brunch,
    tag: "NEW SEASON",
  },
  {
    name: "Chef’s Table Selection",
    category: "FISH",
    description: "Thoughtfully prepared and presented",
    image: images.chicken,
    tag: "CHEF’S PICK",
  },
];

const categories = ["ALL", "SALAD", "PASTA", "FISH", "SPECIAL"];
const offers = [
  {
    title: "Garden Table",
    eyebrow: "SPECIAL GATHERING",
    copy: "Fresh, generous and full of colour.",
    image: images.salad,
    tone: "mint",
  },
  {
    title: "Pasta Celebration",
    eyebrow: "CHEF’S SELECTION",
    copy: "A comforting centrepiece to share.",
    image: images.pasta,
    tone: "sand",
  },
  {
    title: "Noodle Feast",
    eyebrow: "CROWD FAVOURITE",
    copy: "A little more flavour for the table.",
    image: images.noodles,
    tone: "blue",
  },
  {
    title: "Sushi & Small Bites",
    eyebrow: "SIGNATURE MENU",
    copy: "Beautiful bites for special moments.",
    image: images.sushi,
    tone: "rose",
  },
];

const faqs = [
  [
    "What kinds of events do you cater?",
    "CaterPro brings thoughtfully planned food experiences to weddings, corporate events, family celebrations and intimate gatherings.",
  ],
  [
    "How do I request a catering booking?",
    "Explore the packages, choose the experience that suits your event, then send a request with your date and guest count.",
  ],
  [
    "Can I ask about dietary preferences?",
    "Absolutely. Include allergies and dietary preferences in your booking request so the catering team can guide your menu selection.",
  ],
  [
    "When is payment due?",
    "Your booking is confirmed first. Payment becomes available after the event has been completed.",
  ],
];

const reveal = {
  hidden: { opacity: 0, y: 34, filter: "blur(7px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: [0.2, 0.8, 0.2, 1] },
  },
};

export default function Home() {
  const [category, setCategory] = useState("ALL");
  const [activeFaq, setActiveFaq] = useState(0);
  const reduceMotion = useReducedMotion();
  const filtered = useMemo(
    () =>
      category === "ALL"
        ? menuItems
        : menuItems.filter((item) => item.category === category),
    [category],
  );
  const float = reduceMotion
    ? {}
    : { y: [0, -15, 0], x: [0, 7, 0], rotate: [0, 3, 0], scale: [1, 1.035, 1] };

  return (
    <main className="video-match-home">
      <section className="vm-hero">
        <div className="vm-paper-grain" />
        <div className="vm-hero-leaves" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="vm-hero-top">
          <span className="vm-availability">✦ &nbsp; MADE FOR GATHERING</span>
          <h1>
            Catering for Every
            <br />
            <em>Occasion You Love.</em>
          </h1>
          <div className="vm-hero-copy">
            <p>
              Beautifully prepared food brings people closer. Discover
              thoughtful catering experiences made for the moments worth
              sharing.
            </p>
            <p>
              From intimate dinners to joyful celebrations, CaterPro takes care
              of the details so you can enjoy every moment around the table.
            </p>
          </div>
          <div className="vm-hero-actions">
            <Link href="/packages" className="vm-green-btn">
              Explore Packages <ArrowUpRight size={16} />
            </Link>
            <Link href="/contact?subject=catering-partner" className="vm-light-btn">
              Become a Partner <ArrowRight size={15} />
            </Link>
            <Link href="/about" className="vm-story-link">
              Our Story <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
        <div className="vm-food-floats" aria-hidden="true">
          {[images.pasta, images.salad, images.chicken, images.sushi].map(
            (src, i) => (
              <motion.div
                key={src}
                className={`vm-float-dish vm-dish-${i + 1}`}
                animate={float}
                transition={{
                  duration: 6 + i * 1.1,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.55,
                }}
              >
                <img src={src} alt="" />
              </motion.div>
            ),
          )}
        </div>
        <div className="vm-hero-bottom">
          <span>FRESH INGREDIENTS</span>
          <i />
          <span>THOUGHTFUL SERVICE</span>
          <i />
          <span>MEMORABLE MOMENTS</span>
        </div>
        <div className="vm-scroll-cue">
          SCROLL TO EXPLORE <span />
        </div>
      </section>

      <FeaturedPackages />
      <Testimonials />
      <section className="vm-favourites vm-section">
        <motion.div
          className="vm-section-heading"
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <span className="vm-eyebrow">A TASTE OF CATERPRO</span>
          <h2>
            Customer <em>Favourites</em>
          </h2>
          <p>
            Explore the dishes and experiences guests love to bring to the
            table.
          </p>
        </motion.div>
        <div
          className="vm-categories"
          role="tablist"
          aria-label="Food categories"
        >
          {categories.map((item) => (
            <button
              key={item}
              role="tab"
              aria-selected={category === item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item === "SALAD"
                ? "🥗"
                : item === "PASTA"
                  ? "🥟"
                  : item === "FISH"
                    ? "🐟"
                    : item === "SPECIAL"
                      ? "✧"
                      : "✣"}{" "}
              <span>{item}</span>
            </button>
          ))}
        </div>
        <motion.div layout className="vm-menu-grid">
          {filtered.map((item, i) => (
            <motion.article
              layout
              key={item.name}
              className="vm-menu-card"
              initial={
                reduceMotion ? false : { opacity: 0, y: 28, scale: 0.985 }
              }
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{
                duration: 0.62,
                delay: reduceMotion ? 0 : (i % 4) * 0.075,
                ease: [0.22, 1, 0.36, 1],
                layout: { duration: 0.38 },
              }}
            >
              <Link href="/packages" className="vm-menu-card-link">
                <span className="vm-menu-tag">{item.tag}</span>
                <div className="vm-menu-image">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    onError={(event) => {
                      const image = event.currentTarget;
                      if (!image.dataset.fallback) {
                        image.dataset.fallback = "true";
                        image.src = images.salad;
                      }
                    }}
                  />
                </div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <span className="vm-menu-bottom">
                  Explore experience <span>＋</span>
                </span>
              </Link>
            </motion.article>
          ))}
        </motion.div>
        <Link href="/packages" className="vm-view-all">
          Discover all catering packages <ArrowUpRight size={16} />
        </Link>
      </section>

      <section className="vm-offers vm-section">
        <div className="vm-section-heading">
          <span className="vm-eyebrow">CURATED FOR YOUR TABLE</span>
          <h2>
            Special <em>Selections</em>
          </h2>
          <p>
            Inspiration for gatherings, from relaxed lunches to celebrations.
          </p>
        </div>
        <div className="vm-offer-grid">
          {offers.map((offer, i) => (
            <motion.article
              key={offer.title}
              className={`vm-offer-card ${offer.tone}`}
              initial={{ opacity: 0, x: i % 2 ? 28 : -28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75, delay: i * 0.1 }}
            >
              <img src={offer.image} alt={offer.title} />
              <div>
                <small>{offer.eyebrow}</small>
                <h3>{offer.title}</h3>
                <p>{offer.copy}</p>
                <Link href="/packages">
                  Explore <ArrowUpRight size={14} />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="vm-popular-categories vm-section">
        <div className="vm-section-heading">
          <span className="vm-eyebrow">MADE FOR EVERY KIND OF GATHERING</span>
          <h2>Find the right table for <em>your occasion.</em></h2>
          <p>From once-in-a-lifetime celebrations to the meetings that move you forward, discover catering made for the moment.</p>
        </div>
        <div className="vm-category-cards">
          {[
            { title: "Wedding Catering", copy: "A thoughtful menu for your once-in-a-lifetime day.", image: images.table, mark: "01" },
            { title: "Corporate Catering", copy: "Polished hospitality for teams and clients.", image: images.team, mark: "02" },
            { title: "Birthday Party Catering", copy: "Bring everyone together around something delicious.", image: images.chicken, mark: "03" },
            { title: "Outdoor Event Catering", copy: "Freshly prepared experiences for open-air moments.", image: images.salad, mark: "04" },
            { title: "Family Gathering Catering", copy: "Comforting favourites for the people who matter.", image: images.brunch, mark: "05" },
          ].map((category, index) => (
            <motion.article key={category.title} className="vm-category-card" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: 0.55, delay: reduceMotion ? 0 : index * 0.07 }}>
              <Link href={`/packages?category=${encodeURIComponent(category.title)}`}>
                <div className="vm-category-photo"><img src={category.image} alt={category.title} loading="lazy"/><span>{category.mark}</span></div>
                <h3>{category.title}</h3><p>{category.copy}</p><b>Explore packages <ArrowUpRight size={14}/></b>
              </Link>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="vm-why-choose vm-section">
        <div className="vm-why-intro">
          <span className="vm-eyebrow">THE CATERPRO DIFFERENCE</span>
          <h2>More than a menu.<br/><em>Peace of mind.</em></h2>
          <p>One place to discover trusted catering partners, understand what is included, and follow every step from request to service completion.</p>
          <Link href="/about" className="text-link">Why CaterPro <ArrowUpRight size={15}/></Link>
        </div>
        <div className="vm-benefit-grid">
          {[
            [ShieldCheck, "Verified catering partners", "Discover catering businesses managed through a role-approved platform."],
            [BadgeCheck, "Flexible package choices", "Compare menus and guest requirements before you submit a request."],
            [WalletCards, "Transparent fixed pricing", "See the per-person price and understand the full booking total."],
            [CalendarCheck, "Organized event tracking", "Follow requests, confirmation and service progress in your dashboard."],
            [CheckCircle2, "Pay after service", "Full payment becomes available only after the event is marked Completed."],
          ].map(([Icon, title, copy]: any, index) => <motion.article key={title} initial={reduceMotion ? false : { opacity: 0, x: 18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: .48, delay: reduceMotion ? 0 : index * .06 }}><span className="vm-benefit-icon"><Icon size={20}/></span><div><h3>{title}</h3><p>{copy}</p></div></motion.article>)}
        </div>
      </section>

      <section className="vm-partner-cta">
        <div className="vm-partner-cta-watermark" aria-hidden="true"/>
        <span className="vm-eyebrow">FOR CATERING PROFESSIONALS</span>
        <h2>Bring your craft to <em>more tables.</em></h2>
        <p>Run a catering business? Connect with our team to learn about becoming a verified CaterPro partner. Partner access is approved by the platform admin.</p>
        <Link href="/contact?subject=catering-partner" className="vm-green-btn">Become a Catering Partner <ArrowUpRight size={16}/></Link>
      </section>

      <section className="vm-reservation vm-section">
        <div className="vm-reserve-art">
          <span className="vm-eyebrow">LET’S PLAN SOMETHING DELICIOUS</span>
          <h2>
            Make a Moment
            <br />
            <em>Worth Gathering For.</em>
          </h2>
          <p>
            Tell us a little about your occasion. We’ll help you find the right
            catering experience.
          </p>
          <div className="vm-ingredient-art">
            <img src={images.chef} alt="Chef preparing fresh ingredients" />
          </div>
          <div className="vm-herb-watermark" />
        </div>
        <div className="vm-reserve-card">
          <div className="vm-form-title">
            <CalendarDays />
            <div>
              <h3>Event Enquiry</h3>
              <p>Start planning your gathering</p>
            </div>
          </div>
          <div className="vm-form-grid">
            <label>
              YOUR NAME
              <input placeholder="Name here" />
            </label>
            <label>
              EMAIL ADDRESS
              <input type="email" placeholder="Email here" />
            </label>
            <label>
              PHONE NUMBER
              <input placeholder="Phone number" />
            </label>
            <label>
              EVENT DATE
              <input type="date" />
            </label>
            <label>
              GUEST COUNT
              <select defaultValue="">
                <option value="" disabled>
                  Select guests
                </option>
                <option>Up to 25</option>
                <option>26–50</option>
                <option>51–100</option>
                <option>100+</option>
              </select>
            </label>
            <label>
              EVENT TYPE
              <select defaultValue="">
                <option value="" disabled>
                  Select occasion
                </option>
                <option>Wedding</option>
                <option>Corporate</option>
                <option>Birthday</option>
                <option>Private gathering</option>
              </select>
            </label>
            <label className="vm-full">
              TELL US ABOUT YOUR EVENT
              <textarea placeholder="A few details about your occasion..." />
            </label>
          </div>
          <Link href="/packages" className="vm-green-btn vm-form-submit">
            Explore packages & request booking <ArrowUpRight size={16} />
          </Link>
          <small className="vm-form-note">
            No payment is required to send a booking request.
          </small>
        </div>
      </section>

      <section className="vm-features vm-section">
        <div className="vm-section-heading">
          <span className="vm-eyebrow">SIMPLE FROM START TO SERVE</span>
          <h2>
            A Thoughtful, <em>Seamless Experience</em>
          </h2>
        </div>
        <div className="vm-feature-grid">
          {[
            [
              "01",
              "Discover your menu",
              "Browse catering packages designed for different occasions.",
            ],
            [
              "02",
              "Tell us your plans",
              "Share your event date, guest count and preferences.",
            ],
            [
              "03",
              "We prepare with care",
              "Our catering team coordinates the details with you.",
            ],
            [
              "04",
              "Enjoy the gathering",
              "Be present with your guests while we take care of the food.",
            ],
          ].map(([n, t, d], i) => (
            <motion.article
              key={n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <span>{n}</span>
              <div className="vm-feature-icon">
                {i === 0 ? (
                  <Utensils />
                ) : i === 1 ? (
                  <CalendarDays />
                ) : i === 2 ? (
                  <ChefHat />
                ) : (
                  <CheckCircle2 />
                )}
              </div>
              <h3>{t}</h3>
              <p>{d}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="vm-delivery">
        <div className="vm-delivery-copy">
          <span className="vm-eyebrow">THOUGHTFULLY SERVED</span>
          <h2>
            We Bring the
            <br />
            <em>Goodness to You.</em>
          </h2>
          <p>
            From kitchen preparation to the finishing touches at your venue,
            every detail is handled with care.
          </p>
          <div className="vm-partner-tags">
            <span>WEDDINGS</span>
            <span>CORPORATE</span>
            <span>PRIVATE EVENTS</span>
          </div>
        </div>
        <div className="vm-delivery-image">
          <img src={images.team} alt="Catering team preparing an event" />
          <div className="vm-delivery-stamp">
            <Truck />
            <b>
              Made for
              <br />
              your moment
            </b>
          </div>
        </div>
      </section>

      <section className="vm-faq vm-section">
        <div className="vm-faq-art">
          <span className="vm-eyebrow">A LITTLE HELP</span>
          <h2>
            Good to <em>Know.</em>
          </h2>
          <div className="vm-chef-illustration">
            <ChefHat size={88} />
            <Utensils size={34} />
            <Leaf size={30} />
          </div>
          <p>Questions before you gather? We’re happy to help.</p>
        </div>
        <div className="vm-faq-list">
          {faqs.map(([q, a], i) => (
            <div
              key={q}
              className={`vm-faq-item ${activeFaq === i ? "active" : ""}`}
            >
              <button onClick={() => setActiveFaq(activeFaq === i ? -1 : i)}>
                <span>{q}</span>
                {activeFaq === i ? <Minus size={17} /> : <Plus size={17} />}
              </button>
              {activeFaq === i && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                >
                  {a}
                </motion.p>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
