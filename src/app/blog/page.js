"use client"
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import PostCard from '../components/PostCards';
import Link from 'next/link';



const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = `Latest Posts  | ${process.env.NEXT_PUBLIC_META_TITLE}`;
    document.querySelector('meta[name="description"]')?.setAttribute(
      'content',
      'Check out the latest blog posts from the creators of this website.'
    );
  }, []);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch('/api/posts');
        if (!response.ok) throw new Error('Failed to fetch posts');
        const data = await response.json();
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 mt-20">
        <div className="flex justify-between items-center mb-12">
          <div className="h-10 w-48 bg-base-300 animate-pulse rounded-lg" />
          <div className="h-12 w-40 bg-base-300 animate-pulse rounded-md" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-base-300 bg-base-200/50 overflow-hidden">
              <div className="h-48 w-full bg-base-300 animate-pulse" />
              <div className="p-5 space-y-3">
                <div className="h-6 w-3/4 bg-base-300 animate-pulse rounded" />
                <div className="h-4 w-full bg-base-300 animate-pulse rounded" />
                <div className="h-4 w-2/3 bg-base-300 animate-pulse rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="container mx-auto px-4 py-24 mt-20 text-center">
        <p className="text-error text-lg mb-4">Error: {error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn btn-primary btn-sm text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 mt-20">
      <div className=' flex justify-between'>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl text-primary font-bold mb-8"
        >
          Latest Posts
        </motion.h1>
        <Link href={'/blog/create-post-open'}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex justify-end text-lg bg-primary py-3 px-8 text-white rounded-md hover:bg-primary/95 mb-12"
          >
            Create New Post
          </motion.button>
        </Link>

      </div>

      {posts.length === 0 ? (
        <div className="text-center py-16 text-base-content/60">
          No blog posts published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, index) => (
            <PostCard key={post._id} post={post} index={index} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;