export default function ContactPage() {
  return (
    <main id="main" className="contact-main">
      <div className="wrap contact-layout">
        <section className="contact-content" aria-labelledby="contact-title">
          <h1 id="contact-title">Contact us</h1>
          <p className="contact-intro">Contact Voyageon Tours about a safari, coastal holiday or other trip in Kenya.</p>
          <div className="contact-options">
            <section aria-labelledby="contact-trip">
              <h2 id="contact-trip">Trip enquiries</h2>
              <p>Share your dates, group size and the places you have in mind.</p>
              <a className="button button-primary" href="/enquire.html">Start your enquiry</a>
            </section>
            <section aria-labelledby="contact-instagram">
              <h2 id="contact-instagram">General questions</h2>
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
