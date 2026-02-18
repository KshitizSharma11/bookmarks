# Smart Bookmark App

A simple, real-time bookmark manager built with Next.js, Supabase, and Tailwind CSS.

## Features
- **Google OAuth Login**: Secure authentication via Supabase Google provider.
- **Bookmark Management**: Add and delete bookmarks (URL + Title).
- **Private Storage**: Each user can only see and manage their own bookmarks using Supabase Row Level Security (RLS).
- **Real-time Updates**: Live updates across tabs using Supabase Realtime.
- **Premium UI**: Clean, responsive design with dark mode support.

## Tech Stack
- **Framework**: Next.js (App Router)
- **Database/Auth**: Supabase
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Challenges & Solutions

### 1. TypeScript Strictness with Supabase Realtime
**Problem**: Encountered lint errors when configuring the `.on('postgres_changes', ...)` event, specifically missing the `schema` parameter and implicit `any` types for the payload.
**Solution**: Explicitly added `schema: 'public'` and defined a type for the payload to satisfy TypeScript's safety requirements.

### 2. Ensuring Data Privacy (RLS)
**Problem**: Needed to ensure User A cannot see User B's bookmarks.
**Solution**: Implemented Row Level Security (RLS) on the `bookmarks` table. Created policies for `SELECT`, `INSERT`, and `DELETE` that filter/check based on `auth.uid() = user_id`.

### 3. Real-time Subscription Management
**Problem**: Real-time subscriptions could lead to memory leaks or stale data if not handled properly.
**Solution**: Used the `useEffect` cleanup function in React to unsubscribe from the Supabase channel when the component unmounts.

## Setup Instructions

1. **Environment Variables**:
   Create a `.env.local` file with:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

2. **Supabase Schema**:
   Run the SQL provided in `supabase/migrations/schema.sql` in your Supabase SQL Editor.

3. **Enable Google Auth**:
   In Supabase Dashboard, go to Authentication > Providers and enable Google. Configure your Google OAuth credentials.

4. **Run Locally**:
   ```bash
   npm install
   npm run dev
   ```
