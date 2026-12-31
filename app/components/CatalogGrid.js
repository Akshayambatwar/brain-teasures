"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

const AGE_FILTERS = [
  { id: "all", label: "All Ages" },
  { id: "4-7", label: "Ages 4–7" },
  { id: "6-9", label: "Ages 6–9" },
  { id: "7-12", label: "Ages 7–12" },
];

function getBookMeta(book) {
  if (Array.isArray(book.ageGroups) && book.ageGroups.length > 0) {
    return {
      ageGroups: book.ageGroups,
      ageLabel: book.ageLabel || `Ages ${book.ageGroups[0]}`,
      category: book.category || "Workbook",
    };
  }

  const title = (book.title || "").toLowerCase();
  if (title.includes("visual detective")) {
    return {
      ageGroups: ["4-7", "6-9"],
      ageLabel: "Ages 4–9",
      category: "Visual Logic",
    };
  }
  if (title.includes("smart hearts")) {
    return {
      ageGroups: ["4-7", "6-9"],
      ageLabel: "Ages 4–9",
      category: "Emotional Learning",
    };
  }
  if (title.includes("color with a twist")) {
    return {
      ageGroups: ["4-7"],
      ageLabel: "Ages 4–8",
      category: "Creative Thinking",
    };
  }
  if (title.includes("volume 1")) {
    return {
      ageGroups: ["7-12"],
      ageLabel: "Ages 7–12",
      category: "Analytical Puzzles",
      isFlagship: true,
    };
  }
  if (title.includes("juniors")) {
    return {
      ageGroups: ["4-7"],
      ageLabel: "Ages 5–7",
      category: "Early Genius",
    };
  }
  if (title.includes("write direction")) {
    return {
      ageGroups: ["6-9", "7-12"],
      ageLabel: "Ages 6+",
      category: "Creative Writing",
    };
  }

  return {
    ageGroups: ["4-7", "6-9", "7-12"],
    ageLabel: "Ages 4–12",
    category: "Activity Workbook",
  };
}

export default function CatalogGrid({ books }) {
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredBooks = books.filter((book) => {
    if (activeFilter === "all") return true;
    const { ageGroups } = getBookMeta(book);
    return ageGroups.includes(activeFilter);
  });

  return (
    <section id="catalog" className="py-section">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Explore Our Workbooks
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              Pick by your child&apos;s age group or skill focus. Every book
              ships across India in durable spiral binding.
            </p>
          </div>

          {/* Age Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter workbooks by age group"
            className="flex flex-wrap items-center gap-2"
          >
            {AGE_FILTERS.map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab.id)}
                  className={
                    active
                      ? "px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change cursor-pointer"
                      : "px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change cursor-pointer"
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredBooks.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              No workbooks found for this age group right now.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {filteredBooks.map((book) => {
              const meta = getBookMeta(book);
              return (
                <article
                  key={book._id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-surface-enter flex flex-col h-full"
                >
                  <div className="relative bg-light-surface-container-low h-72 overflow-hidden">
                    <Image
                      src={book.landingImage}
                      alt={`${book.title} workbook cover`}
                      fill
                      className="object-contain p-2"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      priority
                    />
                    {book.isNewRelease ? (
                      <span className="absolute top-3 left-3 z-10 font-label text-label-sm bg-light-secondary text-light-on-secondary px-2.5 py-1 rounded-full">
                        New Release
                      </span>
                    ) : meta.isFlagship ? (
                      <span className="absolute top-3 left-3 z-10 font-label text-label-sm bg-light-primary text-light-on-primary px-2.5 py-1 rounded-full">
                        Flagship
                      </span>
                    ) : null}
                    <span className="absolute top-3 right-3 z-10 font-label text-label-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-2.5 py-1 rounded-full">
                      {meta.ageLabel}
                    </span>
                  </div>

                  <div className="p-5 flex flex-col gap-3 flex-1">
                    <header className="flex flex-col gap-1">
                      <h3 className="font-title text-title-lg text-light-on-surface">
                        {book.title}
                      </h3>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        by {book.author} • {meta.category}
                      </p>
                    </header>

                    <p className="font-body text-body-md text-light-on-surface-variant flex-1 text-pretty">
                      {book.description}
                    </p>

                    <footer className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
                      <div>
                        <span className="font-headline text-title-lg text-light-on-surface tabular-nums">
                          ₹{book.price}
                        </span>
                        <span className="ml-1 font-label text-label-sm text-light-on-surface-variant">
                          + Shipping
                        </span>
                      </div>
                      <Link
                        href={`/book/${book.slug}`}
                        className="inline-flex items-center justify-center px-4 py-2.5 rounded-DEFAULT bg-light-secondary text-light-on-secondary hover:opacity-90 transition-colors duration-state-change"
                      >
                        <span className="font-label text-label-lg">Buy Now</span>
                      </Link>
                    </footer>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
