import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock, BookOpen } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { CardSkeleton } from '../components/Skeletons';
import { SampleDataNotice } from '../components/SampleDataNotice';
import { usePageMeta } from '../hooks/usePageMeta';
import { useCollection } from '../hooks/useCollection';
import { fetchBlogPosts } from '../services/api';
import { SAMPLE_BLOG_POSTS } from '../data/sampleContent';

function normalizePost(p) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category || 'Journal',
    readTime: p.read_time ?? p.readTime ?? '4 min read',
    date: p.date || '',
    author: p.author || 'Ajay Sakhare',
    coverImage: p.cover_image ?? p.coverImage ?? '/images/hero-wedding.jpg',
    excerpt: p.excerpt || '',
  };
}

export function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  usePageMeta({
    title: 'Photography Blog',
    description:
      'Editorial planning guides, lighting notes, wardrobe advice, and wedding stories from चित्रस्पर्श Photography.',
    canonicalPath: '/blog',
    image: '/images/pre-wedding.jpg',
  });

  const { items, loading, error, isSample, retry } = useCollection(
    () => fetchBlogPosts({ perPage: 12 }),
    SAMPLE_BLOG_POSTS,
    []
  );

  const posts = useMemo(() => items.map(normalizePost), [items]);
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(posts.map((p) => p.category)))],
    [posts]
  );
  const filtered = useMemo(
    () => (selectedCategory === 'All' ? posts : posts.filter((p) => p.category === selectedCategory)),
    [posts, selectedCategory]
  );

  return (
    <>
      <PageHero
        eyebrow="The Journal"
        title="Guides, essays & behind-the-lens stories."
        subtitle="Practical wisdom for couples planning timelines, wardrobe palettes, and heirloom portraits—managed effortlessly from the Studio Admin dashboard."
        image="/images/gallery-ring-macro.jpg"
        breadcrumb="Photography Blog"
      />

      <section className="min-h-[60vh] bg-ivory py-16 lg:py-24">
        <div className="container-luxury">
          <div className="mb-10 flex flex-wrap items-center justify-center gap-2.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition-all ${
                  selectedCategory === cat
                    ? 'bg-obsidian text-gold-light shadow-luxury'
                    : 'border border-obsidian/15 bg-white text-charcoal-muted hover:border-gold hover:text-obsidian'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {isSample && (
            <SampleDataNotice
              className="mx-auto mb-10 max-w-3xl"
              label="Editorial Preview"
              message="Displaying sample journal essays while the backend server is offline. Publish articles directly in Studio Admin → Blog Posts to display them here automatically."
            />
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <CardSkeleton key={n} tall />
              ))}
            </div>
          ) : error ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-amber-300 bg-amber-50 p-10 text-center text-sm text-amber-900">
              <p>{error}</p>
              <button type="button" onClick={retry} className="btn-obsidian mt-5">
                Retry
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-obsidian/10 bg-white p-12 text-center">
              <BookOpen className="mx-auto h-10 w-10 text-gold-deep" />
              <p className="mt-4 font-serif text-2xl text-obsidian">No articles found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {filtered.map((post, idx) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: (idx % 2) * 0.08 }}
                  className="group flex flex-col overflow-hidden rounded-[2rem] border border-obsidian/8 bg-white shadow-editorial transition-all duration-500 hover:-translate-y-1 hover:border-gold/40 hover:shadow-luxury"
                >
                  <Link to={`/blog/${post.slug}`} className="relative aspect-[16/10] overflow-hidden bg-obsidian-200">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-5 top-5 rounded-full border border-white/25 bg-obsidian/60 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-pale backdrop-blur-md">
                      {post.category}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-7 sm:p-8">
                    <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-charcoal-soft">
                      <span>{post.date || 'Journal'}</span>
                      <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-gold-deep" />
                        {post.readTime}
                      </span>
                    </div>

                    <h2 className="mt-3 font-serif text-2xl font-medium leading-snug text-obsidian transition-colors group-hover:text-gold-deep sm:text-3xl">
                      <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                    </h2>

                    <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal-muted">
                      {post.excerpt}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-obsidian/8 pt-5">
                      <span className="text-xs font-medium text-charcoal-soft">
                        By {post.author}
                      </span>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian transition-colors hover:text-gold-deep"
                      >
                        Read Story <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
