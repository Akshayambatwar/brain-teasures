"use client";

const testimonials = [
  {
    name: "Writa Bhattacharjee",
    initials: "WB",
    subtitle: "Verified Buyer • Brain Teasers Volume 1",
    avatarClass: "bg-light-primary text-light-on-primary",
    rating: 5,
    review:
      "No two subsequent challenges are similar, so kids don't start solving mechanically. They have to figure out what needs to be done on their own, which really develops analytical and lateral thinking. I bought Brain Teasers for my nephews and wish I was a kid again!",
  },
  {
    name: "Preeti Suman Gupta",
    initials: "PG",
    subtitle: "Verified Parent • Brain Teasers & Juniors",
    avatarClass: "bg-light-secondary text-light-on-secondary",
    rating: 5,
    review:
      "I recently bought Brain Teasers for my kids and it's been such a great experience! It keeps them away from screens and encourages problem-solving in an exciting way. My 3-year-old twins also love Brain Teasers for Juniors—such a great way to learn through play!",
  },
];

export default function Testimonials() {
  return (
    <section id="reviews" className="py-section">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
        <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
          <h2 className="font-headline text-headline-lg text-light-on-surface">
            What Our Customers Say
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Trusted by parents, aunts, and educators across India.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {testimonials.map((t, idx) => (
            <article
              key={idx}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-3">
                <div
                  className="flex items-center gap-1 text-warning-gold"
                  aria-label={`${t.rating} out of 5 stars`}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className="material-symbols-outlined text-[18px]"
                      style={{
                        fontVariationSettings:
                          star <= t.rating ? "'FILL' 1" : "'FILL' 0",
                      }}
                      aria-hidden="true"
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="font-body text-body-md text-light-on-surface text-pretty">
                  &ldquo;{t.review}&rdquo;
                </p>
              </div>

              <footer className="flex items-center gap-3 pt-3 border-t border-light-outline-variant">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-label text-label-lg shrink-0 ${t.avatarClass}`}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="font-title text-title-md text-light-on-surface">
                    {t.name}
                  </p>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    {t.subtitle}
                  </p>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
