"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

function getAgeBadge(book) {
  if (book.ageLabel) return book.ageLabel;
  const title = (book.title || "").toLowerCase();
  if (title.includes("visual detective") || title.includes("smart hearts")) {
    return "Ages 4–9";
  }
  if (title.includes("color with a twist")) return "Ages 4–8";
  if (title.includes("volume 1")) return "Ages 7–12";
  if (title.includes("juniors")) return "Ages 5–7";
  if (title.includes("write direction")) return "Ages 6+";
  return "Ages 4–12";
}

export default function Recommendations({ excludeIds = [] }) {
  const [recommendedBooks, setRecommendedBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const excludeIdsString = JSON.stringify(excludeIds);

  useEffect(() => {
    let active = true;
    const excluded = JSON.parse(excludeIdsString);
    fetch("/api/books")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const booksArray = Array.isArray(data) ? data : [];
        const other = booksArray
          .filter((b) => !excluded.includes(b._id))
          .slice(0, 2);
        setRecommendedBooks(other);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load recommendations", err);
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [excludeIdsString]);

  if (loading || recommendedBooks.length === 0) return null;

  return (
    <section className="pt-gutter-lg border-t border-light-outline-variant flex flex-col gap-gutter-md">
      <h2 className="font-headline text-headline-md text-light-on-surface">
        You May Also Like
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        {recommendedBooks.map((book) => (
          <Link
            href={`/book/${book.slug}`}
            key={book._id}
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
              <span className="self-start font-label text-label-sm bg-light-tertiary-container text-light-on-tertiary-container px-2 py-0.5 rounded-full">
                {getAgeBadge(book)}
              </span>
              <h3 className="font-title text-title-md text-light-on-surface">
                {book.title}
              </h3>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                by {book.author}
              </p>
              <span className="font-headline text-title-md text-light-on-surface tabular-nums">
                ₹{book.price}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
