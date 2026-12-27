import { ArrowUpRight, Mail, MapPin, Phone, Sparkles } from "lucide-react";

export default function Contact() {
  return (
    <main className="inner-page contact-page">
      <section className="page-hero contact-hero">
        <div className="contact-hero-copy">
          <span className="eyebrow">WE'D LOVE TO HEAR FROM YOU</span>
          <h1>Let's start<br />a <em>conversation.</em></h1>
          <p>Tell us what you're celebrating. We'll help you make it memorable.</p>
        </div>
        <div className="contact-hero-art" aria-label="An elegant catered table setting">
          <div className="contact-art-orbit contact-art-orbit-one" />
          <div className="contact-art-orbit contact-art-orbit-two" />
          <div className="contact-art-photo contact-art-photo--editorial">
            <img
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1100&q=85"
              alt="An elegant catering spread styled with fresh seasonal ingredients"
              fetchPriority="high"
            />
          </div>
          <div className="contact-art-note"><Sparkles size={14} /><span>MADE FOR<br />GATHERING</span></div>
          <span className="contact-art-caption">THOUGHTFULLY PREPARED · BEAUTIFULLY SHARED</span>
        </div>
      </section>

      <section className="contact-layout section-pad">
        <div className="contact-intro">
          <span className="eyebrow">GET IN TOUCH</span>
          <h2>Every great gathering<br />starts <em>somewhere.</em></h2>
          <p className="contact-intro-copy">A first hello is all it takes. Share your plans with us and let's shape an experience your guests will remember.</p>
          <div className="contact-item"><Mail /> <a href="mailto:hello@caterpro.com">hello@caterpro.com</a></div>
          <div className="contact-item"><Phone /> <a href="tel:+8801XXXXXXXXX">+880 1XXX-XXXXXX</a></div>
          <div className="contact-item"><MapPin /> Dhaka, Bangladesh</div>
          <div className="contact-social-proof"><span /> A thoughtful team, ready to help bring your table together.</div>
        </div>
        <form className="contact-form">
          <div className="contact-form-heading"><span className="eyebrow">TELL US ABOUT YOUR PLANS</span><h3>Let's make it <em>memorable.</em></h3></div>
          <label>Your name<input placeholder="Name" /></label>
          <label>Email address<input type="email" placeholder="Email" /></label>
          <label>Tell us about your occasion<textarea rows={5} placeholder="A few details about your event..." /></label>
          <button type="button" className="button button-dark">Send enquiry <ArrowUpRight size={16} /></button>
          <p className="contact-form-footnote">We’ll use these details only to respond to your enquiry.</p>
        </form>
      </section>
    </main>
  );
}
