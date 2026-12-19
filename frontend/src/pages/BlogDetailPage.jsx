import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Calendar } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { fetchBlogPostBySlug, isSampleFallbackEnabled } from '../services/api';
import { SAMPLE_BLOG_POSTS } from '../data/sampleContent';

export function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchBlogPostBySlug(slug);
        if (!active) return;
        setPost({
          title: res.title,
          category: res.category || 'Journal',
          readTime: res.read_time || '4 min read',
          date: res.date || '',
          author: res.author || 'Ajay Sakhare',
          coverImage: res.cover_image || '/images/hero-wedding.jpg',
          excerpt: res.excerpt || '',
          contentHtml: res.content_html || '',
          paragraphs: Array.isArray(res.content) ? res.content : [],
        });
      } catch {
        if (!active) return;
        const sample = isSampleFallbackEnabled()
          ? SAMPLE_BLOG_POSTS.find((p) => p.slug === slug)
          : null;
        if (sample) {
          setPost({
            ...sample,
            contentHtml: '',
            paragraphs: sample.content,
          });
        } else {
          setError('Article not found.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  usePageMeta({
    title: post ? post.title : 'Journal Article',
    description: post ? post.excerpt : 'Read editorial guides from चित्रस्पर्श Photography.',
    canonicalPath: `/blog/${slug}`,
    image: post ? post.coverImage : '/images/hero-wedding.jpg',
  });

  if (loading) {
    return (
      <section className="min-h-[70vh] bg-ivory pb-24 pt-36">
        <div className="container-luxury max-w-3xl space-y-5">
          <div className="skeleton-shimmer h-6 w-32 rounded-full" />
          <div className="skeleton-shimmer h-14 w-full rounded-2xl" />
          <div className="skeleton-shimmer h-96 w-full rounded-3xl" />
          <div className="skeleton-shimmer h-4 w-full rounded-full" />
          <div className="skeleton-shimmer h-4 w-5/6 rounded-full" />
        </div>
      </section>
    );
  }

  if (error || !post) {
    return (
      <section className="min-h-[70vh] bg-ivory pb-24 pt-40 text-center">
        <div className="container-luxury max-w-xl">
          <h1 className="font-serif text-4xl font-medium text-obsidian">Article not found</h1>
          <p className="mt-3 text-sm text-charcoal-muted">
            The essay you are looking for may have moved or been unpublished.
          </p>
          <Link to="/blog" className="btn-gold mt-7">
            <ArrowLeft className="h-4 w-4" />
            Back to Journal
          </Link>
        </div>
      </section>
    );
  }

  return (
    <article className="bg-ivory">
      <header className="bg-obsidian pb-20 pt-36 text-white sm:pb-24 sm:pt-44">
        <div className="container-luxury max-w-4xl">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-light hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Journal
          </Link>
          <span className="mt-6 block text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-light">
            {post.category}
          </span>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.1] sm:text-5xl lg:text-[56px]">
            {post.title}
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-white/65">
            <span>By {post.author}</span>
            {post.date && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-gold" />
                {post.date}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-gold" />
              {post.readTime}
            </span>
          </div>
        </div>
      </header>

      <div className="container-luxury max-w-4xl -mt-12 pb-24">
        <div className="overflow-hidden rounded-[2rem] shadow-luxury">
          <img
            src={post.coverImage}
            alt={post.title}
            className="aspect-[16/9] w-full object-cover object-top"
          />
        </div>

        <div className="mx-auto mt-12 max-w-2xl space-y-6 text-base leading-[1.85] text-charcoal-muted">
          {post.contentHtml ? (
            <div
              className="prose prose-lg max-w-none space-y-5 font-sans text-charcoal-muted"
              dangerouslySetInnerHTML={{ __html: post.contentHtml }}
            />
          ) : (
            post.paragraphs.map((para, idx) => <p key={idx}>{para}</p>)
          )}
        </div>

        <div className="mx-auto mt-14 max-w-2xl rounded-3xl border border-gold/30 bg-obsidian p-8 text-center text-white sm:p-10">
          <h2 className="font-serif text-3xl font-medium">Planning a celebration of your own?</h2>
          <p className="mt-2 text-sm text-white/70">
            Let चित्रस्पर्श craft a calm, luminous visual story tailored to your day.
          </p>
          <Link to="/booking" className="btn-gold mt-6">
            <span>Book Your Shoot</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
