export default function IntroSection() {
  const features = [
    {
      icon: "psychology",
      title: "Cognitive Growth",
      description:
        "Crafted puzzles that strengthen logic, pattern recognition, and lateral problem-solving.",
      iconBoxClass: "bg-light-surface-variant text-light-primary",
    },
    {
      icon: "edit_note",
      title: "Skill Mastery",
      description:
        "Progresses naturally from fine motor tracing to confident creative writing.",
      iconBoxClass: "bg-light-primary-container text-light-on-primary-container",
    },
    {
      icon: "palette",
      title: "Vibrant Engagement",
      description:
        "Colorful, kid-friendly illustrations that keep children curious without screen fatigue.",
      iconBoxClass:
        "bg-light-secondary-container text-light-on-secondary-container",
    },
    {
      icon: "school",
      title: "Curriculum Aligned",
      description:
        "Ideal for homeschooling, classroom enrichment, and weekend brain workouts.",
      iconBoxClass: "bg-success-container text-on-success-container",
    },
  ];

  return (
    <section
      id="why-us"
      className="bg-light-surface-container-low border-y border-light-outline-variant py-section"
    >
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
        <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
          <h2 className="font-headline text-headline-lg text-light-on-surface">
            Why Parents &amp; Educators Love Our Workbooks
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Our resources aren&apos;t just about filling in blanks; they are
            about building bridges to independent thinking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          {features.map((feature, idx) => (
            <article
              key={idx}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-3 h-full"
            >
              <div
                className={`w-11 h-11 rounded-md flex items-center justify-center ${feature.iconBoxClass}`}
              >
                <span
                  className="material-symbols-outlined text-[24px]"
                  aria-hidden="true"
                >
                  {feature.icon}
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                {feature.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
