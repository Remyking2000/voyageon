import { LiquidLink } from "../LiquidButton.jsx";
export default function ContactPage() {
  return (
    <main id="main" className="contact-main">
      <div className="wrap contact-layout">
        <section className="contact-content" aria-labelledby="contact-title">
          <p className="eyebrow">Contact us</p>
          <h1 id="contact-title">Let’s talk <em>Kenya.</em></h1>
          <p className="contact-intro">Tell us where you’d love to go. We’ll help you put together a trip around what you want to see and how you like to travel.</p>
          <div className="contact-options">
            <section aria-labelledby="contact-trip">
              <h2 id="contact-trip">Planning a trip?</h2>
              <p>Share your dates, group size and the places you have in mind.</p>
              <LiquidLink className="button-primary" href="/enquire.html">Start your enquiry</LiquidLink>
            </section>
            <section aria-labelledby="contact-instagram">
              <h2 id="contact-instagram">Have a question?</h2>
              <a className="contact-social" href="https://www.instagram.com/voyageonstours/#">Message us on Instagram <span>@voyageonstours</span></a>
            </section>
          </div>
        </section>
        <figure className="contact-photo">
          <img src="/assets/amboseli-elephants-poster.jpg" alt="An elephant and its calf in the grasslands of Amboseli" width="1440" height="810" fetchPriority="high" />
          <figcaption><a href="/destinations/amboseli.html">Amboseli National Park</a></figcaption>
        </figure>
      </div>
    </main>
  );
}
