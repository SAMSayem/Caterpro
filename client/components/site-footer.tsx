import Link from "next/link";
import {
  ArrowUpRight,
  Instagram,
  Facebook,
  Linkedin,
  X as XIcon,
  UtensilsCrossed,
} from "lucide-react";
export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <span className="brand-mark">
              <UtensilsCrossed size={19} />
            </span>
            <span>
              CATER<span className="brand-light">PRO</span>
              <small>EXTRAORDINARY GATHERINGS</small>
            </span>
          </Link>
          <p>
            Thoughtfully curated food experiences for the moments that bring us
            together.
          </p>
          <div className="footer-contact-details">
            <a href="mailto:hello@caterpro.com">hello@caterpro.com</a>
            <span>Dhaka, Bangladesh</span>
            <span>Phone: +880 1XXX-XXXXXX (replace with the verified business number)</span>
          </div>
          <div className="socials">
            <a aria-label="Instagram" href="#"><Instagram /></a>
            <a aria-label="Facebook" href="#"><Facebook /></a>
            <a aria-label="LinkedIn" href="#"><Linkedin /></a>
            <a aria-label="X" href="#"><XIcon /></a>
          </div>
        </div>
        <div className="footer-col">
          <h4>Discover</h4>
          <Link href="/packages">Catering experiences</Link>
          <Link href="/about">Our philosophy</Link>
          <Link href="/contact">Get in touch</Link>
          <Link href="/project-checklist">Project checklist</Link>
        </div>
        <div className="footer-col">
          <h4>For every occasion</h4>
          <Link href="/packages">Weddings & celebrations</Link>
          <Link href="/packages">Corporate dining</Link>
          <Link href="/packages">Private gatherings</Link>
        </div>
        <div className="footer-note">
          <span className="eyebrow">THE CATERPRO LETTER</span>
          <h3>Fresh ideas for<br/><i>your next table.</i></h3>
          <form className="footer-newsletter" onSubmit={(event) => event.preventDefault()}>
            <input type="email" placeholder="Your email address" aria-label="Newsletter email" required />
            <button type="submit">Subscribe <ArrowUpRight size={14}/></button>
          </form>
          <span className="eyebrow">LET'S MAKE IT MEMORABLE</span>
          <h3>
            Good food.
            <br />
            <i>Great company.</i>
          </h3>
          <Link href="/contact" className="text-link">
            Plan your occasion <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 CaterPro. Crafted for gathering.</span>
        <span>Made with care, served with meaning.</span>
        <div>
          <Link href="/login">Account</Link>
          <Link href="/contact">Support</Link>
        </div>
      </div>
    </footer>
  );
}
