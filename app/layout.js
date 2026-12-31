import {
  Alata,
  Poppins,
  Radio_Canada_Big,
  Source_Code_Pro,
} from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import { CartProvider } from "./context/CartContext";
import Script from "next/script";

const radioCanadaBig = Radio_Canada_Big({
  variable: "--font-radio-canada-big",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const alata = Alata({
  variable: "--font-alata",
  subsets: ["latin"],
  weight: ["400"],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
  weight: ["600"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: {
    default: "Brain Teasers Books for Kids | Educational Workbooks",
    template: "%s | Brain Teasers Books",
  },
  description:
    "Buy brain teaser books and educational workbooks for kids to improve critical thinking, logic, and creativity. PAN India delivery.",
  keywords: [
    "brain teaser books",
    "books for kids",
    "critical thinking books",
    "logic puzzles for kids",
    "educational workbooks India",
    "Nilshree books",
    "Brain Teasers for Juniors",
  ],
  metadataBase: new URL("https://brain-teasers.co.in"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Brain Teasers Books for Kids | Educational Workbooks",
    description:
      "Buy brain teaser books and educational workbooks for kids to improve critical thinking and creativity. PAN India delivery.",
    url: "https://brain-teasers.co.in",
    siteName: "Brain Teasers Books",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Brain Teasers Books for Kids",
        type: "image/jpeg",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Brain Teasers Books for Kids",
    description: "Improve your child's problem-solving skills with fun brain teaser workbooks.",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Brain Teasers Books",
    url: "https://brain-teasers.co.in",
    logo: "https://brain-teasers.co.in/books/logo.png",
    email: "brainteasers4all@gmail.com",
    description:
      "Educational workbooks and spiral-bound brain teaser activity books for children aged 4 to 12 in India.",
    sameAs: [
      "https://www.instagram.com/brainteasersforkids?igsh=MTM4bzhzZGwxZjMyaQ==",
    ],
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-9119532127",
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: ["en", "hi"],
    },
  };

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${radioCanadaBig.variable} ${alata.variable} ${sourceCodePro.variable} ${poppins.variable} bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col`}
      >
        <CartProvider>
          <Header />
          <div className="flex-1">{children}</div>
        </CartProvider>
        <Footer />
        <WhatsAppButton />
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
