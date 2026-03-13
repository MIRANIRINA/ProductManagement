'use client';

import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { RootState, AppDispatch } from '@/store/store';
import { hydrateAuth } from '@/store/slices/authSlice';
import { Navigation } from '@/components/Navigation';

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const hydrated = useSelector((state: RootState) => state.auth.hydrated);
  const [mounted, setMounted] = useState(false);

  // Hydrate auth from localStorage on mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('auth_token');
      const storedUser = localStorage.getItem('auth_user');
      if (storedToken && storedUser) {
        dispatch(hydrateAuth({
          token: storedToken,
          user: JSON.parse(storedUser),
          isAuthenticated: true,
        }));
      } else {
        dispatch(hydrateAuth({
          token: null,
          user: null,
          isAuthenticated: false,
        }));
      }
    } catch (e) {
      dispatch(hydrateAuth({
        token: null,
        user: null,
        isAuthenticated: false,
      }));
    }
    setMounted(true);
  }, [dispatch]);

  // Redirect if not authenticated after hydration
  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [hydrated, isAuthenticated, router]);

  // Show loading state while hydrating or if not authenticated
  if (!hydrated || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-700 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navigation />
      <main className="container max-w-7xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
