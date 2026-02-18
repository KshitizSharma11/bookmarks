'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function BookmarkForm() {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !title) return;

    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { error } = await supabase.from('bookmarks').insert([
        { url, title, user_id: user.id }
      ]);

      if (error) {
        console.error('Error adding bookmark:', error.message);
      } else {
        setUrl('');
        setTitle('');
      }
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6 bg-white border border-zinc-200 rounded-2xl dark:bg-black dark:border-zinc-800">
      <h2 className="text-lg font-semibold">Add New Bookmark</h2>
      <div className="flex flex-col gap-2">
        <label htmlFor="title" className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Next.js Documentation"
          className="px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-black dark:bg-zinc-900 dark:border-zinc-800 dark:focus:ring-white"
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="url" className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
          URL
        </label>
        <input
          id="url"
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://nextjs.org"
          className="px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-black dark:bg-zinc-900 dark:border-zinc-800 dark:focus:ring-white"
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="mt-2 px-4 py-2 font-medium text-white bg-black rounded-lg hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
      >
        {loading ? 'Adding...' : 'Add Bookmark'}
      </button>
    </form>
  );
}
