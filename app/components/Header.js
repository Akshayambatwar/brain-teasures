"use client";

import Link from "next/link";
import { useCart } from "../context/CartContext";
import Image from "next/image";

export default function Header() {
  const { cart } = useCart();
      const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
        <>
          {/* Top Trust Strip */}
          <div className="bg-light-primary text-light-on-primary py-2 px-gutter-md">
            <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-center">
              <span className="font-label text-label-sm flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  local_shipping
                </span>
                PAN India Shipping
              </span>
              <span className="font-label text-label-sm flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  menu_book
                </span>
                Flat-Lay Spiral Binding
              </span>
              <span className="font-label text-label-sm flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  child_care
                </span>
                Screen-Free Learning for Ages 4–12
              </span>
            </div>
          </div>

            {/* Sticky Header */}
            <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
              <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin h-16 flex items-center justify-between gap-4">
                <Link
                  href="/"
                  className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-DEFAULT"
                >
                  <Image
                    src="/books/logo.png"
                    alt="Brain Teasers Logo"
                    width={40}
                    height={40}
                    className="object-contain shrink-0"
                    priority
                  />
                  <div className="flex flex-col">
                    <span className="font-headline text-title-md text-light-on-surface leading-tight">
                      Brain Teasers
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant hidden sm:block">
                      Puzzles that puzzle, Minds that Marvel.
                    </span>
                  </div>
                </Link>

              <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
                <Link
                  href="/#catalog"
                  className="font-label text-label-lg text-light-primary hover:opacity-80 transition-colors duration-state-change"
                >
                  Workbooks
                </Link>
                <Link
                  href="/#why-us"
                  className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change"
                >
                  Why Brain Teasers
                </Link>
                <Link
                  href="/#reviews"
                  className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change"
                >
                  Reviews
                </Link>
                <Link
                  href="/#faq"
                  className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change"
                >
                  FAQ
                </Link>
                <Link
                  href="/blog"
                  className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change"
                >
                  Parent Guides
                </Link>
              </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              aria-label={`Shopping cart with ${totalItems} items`}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              shopping_cart
            </span>
            <span className="font-label text-label-lg hidden sm:inline">Cart</span>
            {totalItems > 0 && (
              <span
                key={totalItems}
                className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-secondary text-light-on-secondary font-mono text-label-sm tabular-nums"
              >
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
    </>
  );
}
