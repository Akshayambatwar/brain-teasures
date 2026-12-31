import Image from "next/image";
import clientPromise from "@/app/lib/mongodb";
import CatalogGrid from "./components/CatalogGrid";
import IntroSection from "./components/IntroSection";
import Testimonials from "./components/Testimonials";
import FAQ from "./components/FAQ";

export const dynamic = "force-dynamic";

async function getBooks() {
  try {
    const client = await clientPromise;
    const db = client.db("bookstore");
    const data = await db
      .collection("books")
      .find({ active: true })
      .sort({ createdAt: -1 })
      .toArray();
    return JSON.parse(JSON.stringify(data));
  } catch (error) {
    console.error("Fetch books error:", error);
    return [];
  }
}

export default async function Home() {
  const books = await getBooks();
  const minPrice =
    books.length > 0 ? Math.min(...books.map((b) => Number(b.price) || 149)) : 149;
  const featuredBook = books.find((b) =>
    (b.title || "").toLowerCase().includes("volume 1")
  );

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Why are your books spirally binded?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Our founder, Nilshree, is a mother to a 10-year-old. Spiral binding keeps pages intact, lets the book lie completely flat, and makes turning pages effortless for kids.",
        },
      },
      {
        "@type": "Question",
        name: "Why haven’t you provided answers at the end?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Without an answer key at the back, children resist the urge to peek and instead build patience, curiosity, and real problem-solving confidence.",
        },
      },
      {
        "@type": "Question",
        name: "Do you accept bulk or corporate orders?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes! Online orders allow up to 5 copies per order. For schools, birthday hampers, or corporate gifting (6+ copies), contact us directly at +91 9119532127 or brainteasers4all@gmail.com.",
        },
      },
      {
        "@type": "Question",
        name: "How long does shipping take?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "We ship PAN India within 24–48 hours of order confirmation. Delivery typically takes 4–6 business days depending on your pincode.",
        },
      },
    ],
  };

  const catalogSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Brain Teasers Activity & Puzzle Workbooks for Kids",
    itemListElement: books.map((book, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `https://brain-teasers.co.in/book/${book.slug}`,
      name: book.title,
    })),
  };

  return (
    <main id="top" className="flex-1 bg-light-surface text-light-on-surface">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogSchema) }}
      />
      {/* Split Editorial Hero */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant py-gutter-xl lg:py-section">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container">
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                auto_awesome
              </span>
              <span className="font-label text-label-sm">
                Where Curiosity Meets Creativity
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Turn Study Time Into Adventure Time
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              Thoughtfully designed, spiral-bound workbooks by Nilshree Yelulkar
              that build logic, focus, and creative confidence for children aged
              4 to 12.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#catalog"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-secondary text-light-on-secondary hover:opacity-90 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
              >
                <span className="font-label text-label-lg">Shop Workbooks</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_downward
                </span>
              </a>

              <a
                href="#why-us"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change"
              >
                <span className="font-label text-label-lg">
                  Why Spiral-Bound?
                </span>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant mt-2">
              <div>
                <p className="font-headline text-title-lg text-light-primary tabular-nums">
                  {books.length || 6} Titles
                </p>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Ages 4 to 12
                </p>
              </div>
              <div>
                <p className="font-headline text-title-lg text-light-primary tabular-nums">
                  ₹{minPrice}+
                </p>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Affordable learning
                </p>
              </div>
              <div>
                <p className="font-headline text-title-lg text-light-primary tabular-nums">
                  4.9 / 5
                </p>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Parent rated
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
              <div className="relative w-full aspect-[4/3] bg-light-surface-container-low">
                <Image
                  src="/books/Vol1_Landing.png"
                  alt="Brain Teasers spiral-bound activity and puzzle workbooks for kids"
                  fill
                  className="object-contain"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>
              <div className="p-4 bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span
                    className="material-symbols-outlined text-[20px] text-success"
                    aria-hidden="true"
                  >
                    verified
                  </span>
                  <span className="font-label text-label-lg text-light-on-surface">
                    Flagship Bestseller: {featuredBook?.title || "Brain Teasers Volume 1"}
                  </span>
                </div>
                <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                  ₹{featuredBook?.price || 499}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Section with Interactive Age Filter */}
      <CatalogGrid books={books} />

      {/* Why Parents & Educators Love Our Workbooks */}
      <IntroSection />

      {/* Customer Reviews */}
      <Testimonials />

      {/* FAQ Section */}
      <FAQ />
    </main>
  );
}
