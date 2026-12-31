import Link from "next/link";
import Image from "next/image";
import { blogPosts } from "@/app/data/blogs";

export const metadata = {
  title: "Parent Guides & Learning Blog",
  description:
    "Practical guides for Indian parents on screen-free learning, critical thinking puzzles, creative writing, and spiral-bound activity workbooks for ages 4–12.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Parent Guides & Learning Blog | Brain Teasers Books",
    description:
      "Screen-free activity ideas, logic puzzle guides, and age-wise workbook recommendations for kids aged 4 to 12.",
    url: "https://brain-teasers.co.in/blog",
    type: "website",
    locale: "en_IN",
  },
};

export default function BlogIndexPage() {
  return (
    <main className="flex-1 bg-light-surface">
      {/* Header Band */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant py-gutter-xl lg:py-section">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-3">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container">
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              menu_book
            </span>
            <span className="font-label text-label-sm">
              Parenting &amp; Learning Guides
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
            Screen-Free Learning Guides for Parents
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
            Tips on building focus, critical thinking, emotional intelligence,
            and creative writing for children aged 4 to 12.
          </p>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-section">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {blogPosts.map((post) => (
            <article
              key={post.slug}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-surface-enter flex flex-col h-full"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="relative h-60 bg-light-surface-container-low overflow-hidden block"
              >
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  className="object-contain p-2"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                <span className="absolute top-3 left-3 font-label text-label-sm bg-light-primary text-light-on-primary px-2.5 py-1 rounded-full">
                  {post.category}
                </span>
                <span className="absolute top-3 right-3 font-label text-label-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-2.5 py-1 rounded-full">
                  {post.ageGroup}
                </span>
              </Link>

              <div className="p-5 flex flex-col gap-3 flex-1">
                <div className="flex items-center gap-3 font-label text-label-sm text-light-on-surface-variant">
                  <span>{post.readTime}</span>
                  <span>•</span>
                  <time dateTime={post.publishedAt}>{post.publishedAt}</time>
                </div>

                <h2 className="font-title text-title-lg text-light-on-surface">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:text-light-primary transition-colors"
                  >
                    {post.title}
                  </Link>
                </h2>

                <p className="font-body text-body-md text-light-on-surface-variant flex-1 text-pretty">
                  {post.excerpt}
                </p>

                <footer className="pt-3 border-t border-light-outline-variant">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-secondary hover:underline"
                  >
                    <span>Read Guide</span>
                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </Link>
                </footer>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
