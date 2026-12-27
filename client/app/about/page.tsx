import Link from "next/link";
import { ArrowUpRight, Leaf, Heart, Utensils } from "lucide-react";

export default function About() {
  return (
    <main className="inner-page about-page">
      <section className="page-hero story-hero">
        <div className="story-hero-copy">
          <span className="eyebrow">A DIFFERENT KIND OF HOSPITALITY</span>
          <h1>We make room<br />for <em>meaningful moments.</em></h1>
          <p>CaterPro brings inspired food and thoughtful service together, so you can be present for what matters.</p>
          <Link href="/packages" className="story-hero-link">Discover our menus <ArrowUpRight size={16} /></Link>
        </div>
        <div className="story-hero-image" role="img" aria-label="An elegant table prepared for a special gathering">
          <span className="story-image-stamp"><Leaf size={15} /> MADE WITH CARE</span>
        </div>
      </section>
      <section className="manifesto">
        <div className="manifesto-image about-image" role="img" aria-label="Thoughtfully prepared dishes ready to be shared" />
        <div className="manifesto-copy">
          <span className="eyebrow">OUR PHILOSOPHY</span>
          <h2>Care is in<br />the <em>details.</em></h2>
          <p>We see catering as more than a menu. It is the rhythm of a room, the warmth of a welcome, the dish everyone talks about on the way home.</p>
          <div className="story-values">
            <span><Utensils size={17} /> Thoughtful menus</span>
            <span><Heart size={17} /> Genuine hospitality</span>
            <span><Leaf size={17} /> Fresh ingredients</span>
          </div>
          <Link href="/packages" className="text-link">Explore our experiences <ArrowUpRight size={16}/></Link>
        </div>
      </section>
    </main>
  );
}
