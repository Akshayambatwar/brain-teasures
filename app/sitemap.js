import clientPromise from "@/app/lib/mongodb";
import { blogPosts } from "@/app/data/blogs";

export default async function sitemap() {
  const baseUrl = "https://brain-teasers.co.in";

  let books = [];
  try {
    const client = await clientPromise;
    const db = client.db("bookstore");
    books = await db.collection("books").find({ active: true }).toArray();
  } catch (error) {
    console.error("Sitemap books fetch error:", error);
  }

  const bookEntries = books.map((book) => ({
    url: `${baseUrl}/book/${book.slug}`,
    lastModified: book.updatedAt
      ? new Date(book.updatedAt)
      : book.createdAt
      ? new Date(book.createdAt)
      : new Date(),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const blogEntries = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const staticEntries = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/refund-policy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  return [...staticEntries, ...bookEntries, ...blogEntries];
}
