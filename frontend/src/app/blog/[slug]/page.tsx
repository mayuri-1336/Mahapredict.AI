'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '../../../context/AppContext';
import { ArrowLeft, Calendar, User, RefreshCw, BookOpen } from 'lucide-react';

interface BlogArticle {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image: string;
  author: string;
  tags: string[];
  createdAt: string;
}

export default function BlogDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { apiUrl } = useApp();
  const slug = params.slug as string;

  const [blog, setBlog] = useState<BlogArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBlogDetails = async () => {
      try {
        const res = await fetch(`${apiUrl}/blogs/${slug}`);
        const data = await res.json();
        if (res.ok && data.success) {
          setBlog(data.blog);
        } else {
          setError(data.message || 'Article not found.');
        }
      } catch (err) {
        setError('Failed to load blog post.');
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchBlogDetails();
  }, [slug, apiUrl]);

  if (loading) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3">
        <RefreshCw className="h-6 w-6 animate-spin text-purple-500" />
        <p className="text-xs text-slate-500">Retrieving article body...</p>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-red-400">{error || 'Article not found.'}</h2>
        <button onClick={() => router.back()} className="inline-flex items-center gap-1 text-sm text-purple-400 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Blogs List
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Back button */}
      <button 
        onClick={() => router.push('/blog')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-8 light:text-slate-600 light:hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Publications</span>
      </button>

      {/* Main post layout */}
      <article className="space-y-6">
        
        {/* Banner image */}
        <div 
          className="h-64 sm:h-96 w-full bg-cover bg-center rounded-3xl border border-white/5 shadow-xl"
          style={{ backgroundImage: `url(${blog.image})` }}
        />

        {/* Metadata row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4 light:border-slate-100">
          <div className="flex flex-wrap gap-2">
            {blog.tags.map(t => (
              <span key={t} className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded border border-purple-500/20">{t}</span>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-purple-400" /> {new Date(blog.createdAt).toLocaleDateString()}</span>
            <span className="flex items-center gap-1"><User className="h-3.5 w-3.5 text-cyan-400" /> By {blog.author}</span>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-4xl font-extrabold text-white light:text-slate-900 tracking-tight leading-tight">{blog.title}</h1>
        
        {/* Summary block */}
        <div className="rounded-2xl border-l-4 border-purple-500 bg-white/5 p-5 text-xs sm:text-sm text-slate-300 leading-relaxed italic light:bg-slate-50 light:text-slate-600">
          {blog.summary}
        </div>

        {/* Body content */}
        <div className="text-xs sm:text-sm text-slate-400 leading-relaxed space-y-4 pt-4 light:text-slate-700">
          {blog.content.split('\n\n').map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

      </article>

    </div>
  );
}
