import { FadeInSection } from "@/components/ui/FadeInSection";
import { TextScatter } from "@/components/ui/text-scatter";
import { blogPosts, BlogContent } from "@/lib/data/blog";
import { notFound } from "next/navigation";
import Link from "next/link";

export async function generateStaticParams() {
  return blogPosts.map((post) => ({
    slug: post.slug,
  }));
}

function renderContent(block: BlogContent, i: number) {
  switch (block.type) {
    case "paragraph":
      return (
        <p key={i} className="text-foreground/85 leading-relaxed mb-6 text-base md:text-lg">
          {block.text}
        </p>
      );
    case "heading2":
      return (
        <h2
          key={i}
          className="text-2xl md:text-3xl font-bold text-foreground mt-12 mb-4 pb-2 border-b border-border"
        >
          {block.text}
        </h2>
      );
    case "heading3":
      return (
        <h3
          key={i}
          className="text-xl font-bold text-foreground mt-8 mb-3"
        >
          {block.text}
        </h3>
      );
    case "quote":
      return (
        <blockquote key={i} className="my-8 pl-5 border-l-4 border-primary">
          <p className="text-foreground/85 italic text-lg leading-relaxed">
            {`"${block.text}"`}
          </p>
          {block.author && (
            <footer className="mt-2 text-sm text-muted-foreground">— {block.author}</footer>
          )}
        </blockquote>
      );
    case "list":
      return (
        <ul key={i} className="list-disc pl-6 mb-6 space-y-2">
          {block.items.map((item, j) => (
            <li key={j} className="text-foreground/85 leading-relaxed text-base md:text-lg">
              {item}
            </li>
          ))}
        </ul>
      );
    case "code":
      return (
        <pre key={i} className="bg-primary text-slate-100 rounded-xl p-5 overflow-x-auto mb-6 text-sm font-mono">
          <code>{block.text}</code>
        </pre>
      );
    case "divider":
      return <hr key={i} className="my-10 border-border" />;
    default:
      return null;
  }
}

export default async function BlogDetail({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const post = blogPosts.find((p) => p.slug === resolvedParams.slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="bg-card min-h-screen">
      {/* Hero Header */}
      <div className="bg-background border-b border-border pt-24 sm:pt-32 pb-10 sm:pb-12">
        <div className="container mx-auto px-4 max-w-3xl">
          <Link
            href="/blog"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 sm:mb-8 gap-1"
          >
            ← Kembali ke Blog
          </Link>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-muted-foreground uppercase tracking-wider mb-4">
            <span>{post.date}</span>
            <span>·</span>
            <span>{`${post.readingTime} baca`}</span>
          </div>
          <TextScatter
            as="h1"
            text={post.title}
            className="font-sans font-bold text-2xl sm:text-3xl md:text-4xl tracking-tight text-foreground leading-tight mb-4 break-words"
          />
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed break-words">
            {post.excerpt}
          </p>
        </div>
      </div>

      {/* Article Body */}
      <FadeInSection>
        <article className="container mx-auto px-4 max-w-3xl py-10 sm:py-16 break-words">
          {post.content.map((block, i) => renderContent(block, i))}

          {/* Footer */}
          <div className="mt-12 sm:mt-16 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/blog"
              className="text-sm font-medium text-foreground hover:text-muted-foreground transition-colors"
            >
              ← Semua Tulisan
            </Link>
            <span className="text-sm text-muted-foreground/80">Alif Ikhwan · {post.date}</span>
          </div>
        </article>
      </FadeInSection>
    </div>
  );
}
