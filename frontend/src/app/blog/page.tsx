'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { BookOpen, Search, Calendar, User, ArrowRight, RefreshCw } from 'lucide-react';
import Link from 'next/link';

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

export default function BlogListingsPage() {
  const { apiUrl } = useApp();
  const [blogs, setBlogs] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(`${apiUrl}/blogs`);
        const data = await res.json();
        if (res.ok && data.success) {
          setBlogs(data.blogs);
        }
      } catch (err) {
        console.error('Failed to fetch blogs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, [apiUrl]);

  // Extract all unique tags
  const allTags = ['All', ...Array.from(new Set(blogs.flatMap(b => b.tags)))];

  const filteredBlogs = blogs.filter(blog => {
    const matchesSearch = blog.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          blog.summary.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = selectedTag === 'All' || blog.tags.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title */}
      <div className="space-y-2 text-center mb-10">
        <div className="inline-flex items-center gap-1 text-purple-400 bg-purple-500/5 px-3 py-1 rounded-full text-xs font-semibold border border-purple-500/20">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Admission Insights</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white light:text-slate-900 tracking-tight">Cap Rounds Guidance & News</h1>
        <p className="text-xs sm:text-sm text-slate-400 light:text-slate-500 max-w-lg mx-auto">
          Read placement reports, official CAP schedule bulletins, and option form strategy guides curated by counselor experts.
        </p>
      </div>

      {/* Filter panel */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-950/40 border border-white/5 rounded-2xl p-4 mb-8 light:bg-slate-100 light:border-slate-200">
        
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <input
            type="text"
            placeholder="Search blogs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs rounded-xl border border-white/10 bg-slate-900/60 p-3 pl-10 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
          />
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
        </div>

        {/* Tags */}
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                selectedTag === tag
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/5 border border-white/5 text-slate-400 hover:text-white light:text-slate-600 light:hover:text-slate-800'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

      </div>

      {loading ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3">
          <RefreshCw className="h-6 w-6 animate-spin text-purple-500" />
          <p className="text-xs text-slate-500">Querying publications database...</p>
        </div>
      ) : filteredBlogs.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-white/5 space-y-3">
          <BookOpen className="h-10 w-10 text-slate-600 opacity-60 mx-auto" />
          <h3 className="text-base font-bold text-white light:text-slate-800">No Publications Matched</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search keywords or clearing tag category filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBlogs.map((blog) => (
            <div 
              key={blog._id}
              className="rounded-2xl border border-white/5 bg-slate-900/30 overflow-hidden flex flex-col justify-between hover:scale-[1.01] transition-transform light:bg-white light:border-slate-200 shadow-md"
            >
              {/* Image banner */}
              <div 
                className="h-44 w-full bg-cover bg-center border-b border-white/5 light:border-slate-100"
                style={{ backgroundImage: `url(${blog.image})` }}
              />

              <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  
                  {/* Tags & date */}
                  <div className="flex justify-between items-center text-[10px] text-slate-500">
                    <div className="flex gap-1">
                      {blog.tags.map(t => (
                        <span key={t} className="text-purple-400 font-bold bg-purple-500/10 px-2 py-0.5 rounded">{t}</span>
                      ))}
                    </div>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(blog.createdAt).toLocaleDateString()}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-bold text-slate-200 line-clamp-2 light:text-slate-800">{blog.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 light:text-slate-600">{blog.summary}</p>
                </div>

                <div className="pt-4 border-t border-white/5 light:border-slate-100 flex justify-between items-center">
                  <span className="text-[10px] text-slate-500 flex items-center gap-1"><User className="h-3.5 w-3.5 text-purple-400" /> By {blog.author}</span>
                  
                  <Link
                    href={`/blog/${blog.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-purple-400 hover:underline"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
