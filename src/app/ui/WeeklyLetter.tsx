import NewsletterSignup from "./NewsletterSignup";

export default function WeeklyLetter({ source }: { source: "home-mapas" | "blog-post" }) {
  return (
    <section className="newsletter-cta" aria-labelledby="weekly-letter-title">
      <div>
        <h2 id="weekly-letter-title" className="font-display text-3xl leading-none text-[var(--champagne-pale)]">Fica por dentro, amiga.</h2>
        <p className="muted mt-3 leading-7">Uma carta por semana com o papo da roda, o que eu estudei e o que ficou na minha bancada. Sem spam, sem fórmula milagrosa.</p>
      </div>
      <NewsletterSignup source={source} buttonLabel="Quero receber" />
    </section>
  );
}
