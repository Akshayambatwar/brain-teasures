"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/app/context/CartContext";
import Loader from "@/app/components/Loader";
import Recommendations from "@/app/components/Recommendations";

function getBookMetadata(book) {
  const title = (book?.title || "").toLowerCase();

  if (title.includes("visual detective")) {
    return {
      ageRange: "4–9 Years",
      format: "Spiral (Lies Flat)",
      benefits: [
        "Visual Discrimination",
        "Focus & Attention",
        "Critical Thinking",
        "Logic & Reasoning",
      ],
    };
  }
  if (title.includes("smart hearts")) {
    return {
      ageRange: "4–9 Years",
      format: "Spiral (Lies Flat)",
      benefits: [
        "Emotional Intelligence",
        "Self-Awareness",
        "Empathy",
        "Social Skills",
      ],
    };
  }
  if (title.includes("color with a twist")) {
    return {
      ageRange: "4–8 Years",
      format: "Spiral (Lies Flat)",
      benefits: [
        "Fine Motor Skills",
        "Observation",
        "Creative Expression",
        "Visual Comparison",
      ],
    };
  }
  if (title.includes("volume 1")) {
    return {
      ageRange: "7–12 Years",
      format: "Spiral-Bound",
      benefits: [
        "Critical Thinking",
        "Logical Reasoning",
        "Lateral Thinking",
        "Map & Language Skills",
      ],
    };
  }
  if (title.includes("juniors")) {
    return {
      ageRange: "5–7 Years",
      format: "Spiral-Bound",
      benefits: [
        "Basic Logic",
        "Pattern Recognition",
        "Fine Motor Control",
        "Early Reasoning",
      ],
    };
  }
  if (title.includes("write direction")) {
    return {
      ageRange: "6+ Years",
      format: "Spiral-Bound",
      benefits: [
        "Creative Writing",
        "Vocabulary",
        "Sentence Structure",
        "Storytelling",
      ],
    };
  }

  return {
    ageRange: "4–12 Years",
    format: "A5 Spiral (Lies Flat)",
    benefits: [
      "Critical Thinking",
      "Problem Solving",
      "Focus & Attention",
      "Creative Confidence",
    ],
  };
}

export default function BookClient({ initialBook = null }) {
  const params = useParams();
  const router = useRouter();

  const [book, setBook] = useState(initialBook);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedQty, setSelectedQty] = useState(1);
  const [showBulkNotice, setShowBulkNotice] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [loading, setLoading] = useState(!initialBook);

  const { cart, addToCart, MAX_ALLOWED } = useCart();

  useEffect(() => {
    if (initialBook) return;
    if (!params?.slug) return;

    fetch(`/api/books/${params.slug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => {
        setBook(data);
        setLoading(false);
      })
      .catch(() => {
        router.push("/");
      });
  }, [initialBook, params?.slug, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-light-surface">
        <Loader />
      </div>
    );
  }

  if (!book) return null;

  const images =
    Array.isArray(book.images) && book.images.length > 0
      ? book.images
      : [book.landingImage];
  const meta = getBookMetadata(book);
  const totalQuantity = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleDecrease = () => {
    if (selectedQty > 1) {
      setSelectedQty((q) => q - 1);
      setShowBulkNotice(false);
    }
  };

  const handleIncrease = () => {
    if (selectedQty < MAX_ALLOWED) {
      const next = selectedQty + 1;
      setSelectedQty(next);
      if (next === MAX_ALLOWED) {
        setShowBulkNotice(true);
      }
    } else {
      setShowBulkNotice(true);
    }
  };

  const handleAddToCart = () => {
    if (totalQuantity + selectedQty > MAX_ALLOWED) {
      setShowBulkNotice(true);
      return;
    }
    addToCart(book, selectedQty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <main className="flex-1 bg-light-surface py-gutter-xl">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
        {/* Breadcrumb Back Link */}
        <div>
          <Link
            href="/#catalog"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to All Workbooks</span>
          </Link>
        </div>

        {/* Product Detail Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Gallery */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="relative w-full max-w-md mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden shadow-sm aspect-[4/5] max-h-[480px]">
              <Image
                src={images[currentImageIndex]}
                alt={`${book.title} - Image ${currentImageIndex + 1}`}
                fill
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImage}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-light-inverse-surface/75 text-light-inverse-on-surface hover:bg-light-inverse-surface flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      chevron_left
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-light-inverse-surface/75 text-light-inverse-on-surface hover:bg-light-inverse-surface flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {images.map((img, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrentImageIndex(index)}
                  aria-label={`View image ${index + 1}`}
                  className={`relative w-20 h-20 rounded-md overflow-hidden shrink-0 bg-light-surface-container-lowest cursor-pointer border-2 transition-colors ${currentImageIndex === index
                    ? "border-light-primary"
                    : "border-light-outline-variant hover:border-light-outline"
                    }`}
                >
                  <Image
                    src={img}
                    alt={`Thumbnail ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </button>
              ))}

              <div className="px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant flex-1 min-w-[200px]">
                <p className="font-label text-label-sm text-light-on-surface">
                  Lies 100% flat while solving
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Durable spiral binding built for kids
                </p>
              </div>
            </div>
          </div>

          {/* Right: Details & Purchase */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {book.isNewRelease && (
                  <span className="font-label text-label-sm bg-light-secondary text-light-on-secondary px-2.5 py-0.5 rounded-full">
                    New Release
                  </span>
                )}
                <span className="font-label text-label-sm bg-light-tertiary-container text-light-on-tertiary-container px-2.5 py-0.5 rounded-full">
                  Ages {meta.ageRange}
                </span>
                <span className="font-label text-label-sm bg-light-surface-variant text-light-primary px-2.5 py-0.5 rounded-full">
                  Spiral-Bound
                </span>
              </div>

              <h1 className="font-headline text-headline-lg text-light-on-surface">
                {book.title}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                by {book.author}
              </p>

              <div className="flex items-baseline gap-2 pt-2">
                <span className="font-display text-headline-lg text-light-on-surface tabular-nums">
                  ₹{book.price}
                </span>
                <span className="font-label text-label-lg text-light-on-surface-variant">
                  + PAN India shipping
                </span>
              </div>
            </div>

            {/* Structured Specs Grid */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
              <div className="flex items-start gap-2.5">
                <span
                  className="material-symbols-outlined text-[20px] text-light-primary mt-0.5"
                  aria-hidden="true"
                >
                  child_care
                </span>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Target Age
                  </p>
                  <p className="font-title text-title-md text-light-on-surface">
                    {meta.ageRange}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span
                  className="material-symbols-outlined text-[20px] text-light-primary mt-0.5"
                  aria-hidden="true"
                >
                  menu_book
                </span>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Format
                  </p>
                  <p className="font-title text-title-md text-light-on-surface">
                    {meta.format}
                  </p>
                </div>
              </div>
            </div>

            {/* Key Learning Benefits */}
            <div className="flex flex-col gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">
                Key Learning Benefits
              </h2>
              <div className="flex flex-wrap gap-2">
                {meta.benefits.map((benefit) => (
                  <span
                    key={benefit}
                    className="font-label text-label-sm px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface"
                  >
                    {benefit}
                  </span>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">
                About This Workbook
              </h2>
              <div
                className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose space-y-2"
                dangerouslySetInnerHTML={{
                  __html: book.fullDescription || book.description,
                }}
              />
            </div>

            {/* Quantity & Add to Cart Controls */}
            <div className="p-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="font-label text-label-lg text-light-on-surface">
                  Quantity (Max {MAX_ALLOWED} per online order)
                </span>
                <div className="inline-flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDecrease}
                    aria-label="Decrease quantity"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      remove
                    </span>
                  </button>
                  <span className="font-mono text-title-md text-light-on-surface tabular-nums w-6 text-center">
                    {selectedQty}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrease}
                    aria-label="Increase quantity"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      add
                    </span>
                  </button>
                </div>
              </div>

              {showBulkNotice && (
                <div className="p-3.5 rounded-DEFAULT bg-light-tertiary-container text-light-on-tertiary-container flex items-start gap-2.5">
                  <span
                    className="material-symbols-outlined text-[18px] mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    info
                  </span>
                  <p className="font-body text-body-md">
                    Maximum {MAX_ALLOWED} copies allowed per online order. For
                    school or bulk hampers, call +91 9119532127 or email
                    brainteasers4all@gmail.com.
                  </p>
                </div>
              )}

              {addedFeedback && (
                <div className="p-3 rounded-DEFAULT bg-success-container text-on-success-container flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span className="font-label text-label-lg">
                    Added {selectedQty} {selectedQty === 1 ? "copy" : "copies"} to
                    your cart!
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-light-secondary text-light-on-secondary hover:opacity-90 transition-colors duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    shopping_bag
                  </span>
                  <span className="font-label text-label-lg">Add to Cart</span>
                </button>

                <Link
                  href="/cart"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:opacity-90 transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">Go to Cart</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* You May Also Like */}
        <Recommendations excludeIds={[book._id]} />
      </div>
    </main>
  );
}
