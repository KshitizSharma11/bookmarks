'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Bookmark {
  id: string;
  url: string;
  title: string;
  created_at: string;
}

export default function BookmarkList() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarks();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('bookmarks-all')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookmarks' },
        (payload: { eventType: string; new: Bookmark | any; old: { id: string } | any }) => {
          if (payload.eventType === 'INSERT') {
            setBookmarks((prev) => [payload.new as Bookmark, ...prev]);
          } else if (payload.eventType === 'DELETE') {
            setBookmarks((prev) => prev.filter((b) => b.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchBookmarks = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching bookmarks:', error.message);
    } else {
      setBookmarks(data ?? []);
    }
    setLoading(false);
  };

  const deleteBookmark = async (id: string) => {
    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting bookmark:', error.message);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading bookmarks...</div>;
  }

  return (
    <div className="flex flex-col gap-4 mt-8">
      <h2 className="text-xl font-bold px-1">Your Bookmarks ({bookmarks.length})</h2>
      {bookmarks.length === 0 ? (
        <p className="text-zinc-500 text-center py-12 border-2 border-dashed border-zinc-200 rounded-2xl dark:border-zinc-800">
          No bookmarks yet. Start by adding one above!
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {bookmarks.map((bookmark) => (
            <div
              key={bookmark.id}
              className="group flex flex-col justify-between p-4 bg-white border border-zinc-200 rounded-2xl hover:shadow-md transition-shadow dark:bg-black dark:border-zinc-800"
            >
              <div>
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 line-clamp-1">
                  {bookmark.title}
                </h3>
                <a
                  href={bookmark.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-zinc-500 hover:text-black dark:hover:text-white line-clamp-1 break-all"
                >
                  {bookmark.url}
                </a>
              </div>
              <button
                onClick={() => deleteBookmark(bookmark.id)}
                className="mt-4 self-end text-xs font-medium text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
