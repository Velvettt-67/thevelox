export function WhySection() {
  return (
    <section id="why" className="sec">
      <p className="lbl">Why Velox</p>
      <h2>Why Velox exists.</h2>
      <p className="sub">
        We want a player where the artwork leads, the interface stays out of the
        way, and choosing music starts with how you feel.
      </p>
    </section>
  );
}

export function FaqSection() {
  return (
    <section id="faq" className="sec">
      <p className="lbl">FAQ</p>
      <h2>Good questions.</h2>
      <div className="faq">
        <details>
          <summary>What is Velox?</summary>
          <p>
            A music player app with a Liquid Glass interface. It hasn’t launched
            yet.
          </p>
        </details>
        <details>
          <summary>When does it launch?</summary>
          <p>The date hasn’t been announced.</p>
        </details>
        <details>
          <summary>Which devices will it run on, and what will it cost?</summary>
          <p>Platforms and pricing will be announced before launch.</p>
        </details>
        <details>
          <summary>Can I hear it now?</summary>
          <p>
            You can stream 30-second previews from Apple’s catalogue here. Full
            songs require a licensed provider. This is not the Velox app.
          </p>
        </details>
        <details>
          <summary>Does this website ask for my details?</summary>
          <p>
            There is no sign-up form. When you search for music, your search
            words are sent to Apple to fetch results.
          </p>
        </details>
      </div>
    </section>
  );
}

export function MakerSection() {
  return (
    <section id="maker" className="sec">
      <p className="lbl">The maker</p>
      <h2>Built by Velvet.</h2>
      <p className="sub">
        Velvet is a web developer and digital creator, building Velox to bring
        design and technology together around music.
      </p>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <nav aria-label="Footer">
        <a href="#listen">About</a>
        <a href="#shelf">Discover</a>
        <a href="#player">Experience</a>
        <a href="#features">Features</a>
        <a href="#faq">FAQ</a>
        <a href="#top">Back to top</a>
      </nav>
      <a
        className="gh-link glass"
        href="https://github.com/Velvettt-67"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit Velvettt-67 on GitHub"
      >
        <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5z"
          />
        </svg>
        <span>Velvettt-67</span>
      </a>
      <p>Velox.Official</p>
    </footer>
  );
}
