import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-light-inverse-surface text-light-inverse-on-surface pt-gutter-xl pb-24">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-xl pb-gutter-xl border-b border-light-outline/30">
        {/* Brand / About */}
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-title-md">Brain Teasers Books</h3>
          <p className="font-body text-body-md opacity-80">
            Educational workbooks designed to improve critical thinking,
            creativity, and problem-solving skills in children.
          </p>
        </div>

        {/* Contact */}
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-title-md">Contact</h3>
          <a
            href="mailto:brainteasers4all@gmail.com"
            className="font-body text-body-md opacity-80 hover:opacity-100 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              mail
            </span>
            brainteasers4all@gmail.com
          </a>
          <a
            href="tel:+919119532127"
            className="font-body text-body-md opacity-80 hover:opacity-100 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              call
            </span>
            +91 9119532127
          </a>
          <p className="font-body text-body-md opacity-80 flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              location_on
            </span>
            India (PAN India Shipping)
          </p>
        </div>

        {/* Legal / Policies */}
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-title-md">Resources &amp; Legal</h3>
          <Link
            href="/blog"
            className="font-body text-body-md opacity-80 hover:opacity-100"
          >
            Parent Guides
          </Link>
          <Link
            href="/privacy-policy"
            className="font-body text-body-md opacity-80 hover:opacity-100"
          >
            Privacy Policy
          </Link>
          <Link
            href="/refund-policy"
            className="font-body text-body-md opacity-80 hover:opacity-100"
          >
            Refund Policy
          </Link>
          <Link
            href="/terms-and-conditions"
            className="font-body text-body-md opacity-80 hover:opacity-100"
          >
            Terms &amp; Conditions
          </Link>
          <Link
            href="/contact"
            className="font-body text-body-md opacity-80 hover:opacity-100"
          >
            Contact Us
          </Link>
        </div>

        {/* Social */}
        <div className="flex flex-col gap-3">
          <h3 className="font-title text-title-md">Follow Us</h3>
          <p className="font-body text-body-md opacity-80">
            Parenting tips, worksheets &amp; updates
          </p>
          <Link
            href="https://www.instagram.com/brainteasersforkids?igsh=MTM4bzhzZGwxZjMyaQ=="
            target="_blank"
            rel="noopener noreferrer"
            className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-DEFAULT bg-light-secondary text-light-on-secondary hover:opacity-90 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              photo_camera
            </span>
            <span className="font-label text-label-lg">Instagram</span>
          </Link>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin pt-gutter-lg text-center">
        <p className="font-label text-label-sm opacity-70">
          © {new Date().getFullYear()} Brain Teasers Books. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
