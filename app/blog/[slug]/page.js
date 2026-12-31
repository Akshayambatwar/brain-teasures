import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { blogPosts, getBlogBySlug } from "@/app/data/blogs";
import clientPromise from "@/app/lib/mongodb";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);

  if (!post) {
    return { title: "Article Not Found" };
  }

  return {
    title: post.metaTitle || post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.description,
      url: `https://brain-teasers.co.in/blog/${post.slug}`,
      images: [post.coverImage],
      type: "article",
      publishedTime: post.publishedAt,
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [post.coverImage],
    },
  };
}

async function getRecommendedBooks(matchTerms = []) {
  try {
    const client = await clientPromise;
    const db = client.db("bookstore");
    const books = await db
      .collection("books")
      .find({ active: true })
      .sort({ createdAt: -1 })
      .toArray();

    const serialized = JSON.parse(JSON.stringify(books));
    if (!matchTerms.length) return serialized.slice(0, 2);

    const matched = serialized.filter((book) => {
      const title = (book.title || "").toLowerCase();
      return matchTerms.some((term) => title.includes(term.toLowerCase()));
    });

    return (matched.length > 0 ? matched : serialized).slice(0, 2);
  } catch (error) {
    console.error("Blog recommended books error:", error);
    return [];
  }
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  const recommendedBooks = await getRecommendedBooks(post.recommendedMatch);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    image: [`https://brain-teasers.co.in${post.coverImage}`],
    datePublished: post.publishedAt,
    author: {
      "@type": "Person",
      name: "Nilshree Yelulkar",
    },
    publisher: {
      "@type": "Organization",
      name: "Brain Teasers Books",
      logo: {
        "@type": "ImageObject",
        url: "https://brain-teasers.co.in/books/logo.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://brain-teasers.co.in/blog/${post.slug}`,
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://brain-teasers.co.in",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Parent Guides",
        item: "https://brain-teasers.co.in/blog",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `https://brain-teasers.co.in/blog/${post.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <main className="flex-1 bg-light-surface py-gutter-xl">
        <article className="max-w-3xl mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg">
          {/* Breadcrumb */}
          <div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                arrow_back
              </span>
              <span>Back to All Guides</span>
            </Link>
          </div>

          {/* Header */}
          <header className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-sm bg-light-primary text-light-on-primary px-2.5 py-0.5 rounded-full">
                {post.category}
              </span>
              <span className="font-label text-label-sm bg-light-tertiary-container text-light-on-tertiary-container px-2.5 py-0.5 rounded-full">
                {post.ageGroup}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {post.readTime}
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {post.title}
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              {post.excerpt}
            </p>
          </header>

          {/* Cover Image */}
          <div className="relative w-full h-64 sm:h-80 rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-contain p-2"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>

          {/* Article Body */}
          <div className="flex flex-col gap-gutter-lg py-2">
            {post.sections.map((section, idx) => (
              <section key={idx} className="flex flex-col gap-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {section.heading}
                </h2>
                {section.paragraphs?.map((p, pIdx) => (
                  <p
                    key={pIdx}
                    className="font-body text-body-lg text-light-on-surface-variant text-pretty"
                  >
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="list-disc pl-5 flex flex-col gap-2 font-body text-body-md text-light-on-surface-variant">
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Recommended Workbooks CTA */}
          {recommendedBooks.length > 0 && (
            <section className="pt-gutter-lg border-t border-light-outline-variant flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Recommended Workbooks
                </h2>
                <Link
                  href="/#catalog"
                  className="font-label text-label-lg text-light-primary hover:underline"
                >
                  View All
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {recommendedBooks.map((book) => (
                  <Link
                    key={book._id}
                    href={`/book/${book.slug}`}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex items-center gap-4 hover:border-light-primary hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    <div className="relative w-20 h-24 rounded-sm overflow-hidden shrink-0 bg-light-surface-container-low">
                      <Image
                        src={book.landingImage}
                        alt={book.title}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {book.title}
                      </h3>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        by {book.author}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="font-headline text-title-md text-light-on-surface tabular-nums">
                          ₹{book.price}
                        </span>
                        <span className="font-label text-label-sm text-light-secondary">
                          Buy Now →
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </main>
    </>
  );
}
