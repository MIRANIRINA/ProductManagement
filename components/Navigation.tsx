'use client';

import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { RootState, AppDispatch } from '@/store/store';
import { logout } from '@/store/slices/authSlice';
import { useI18n } from '@/hooks/useI18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { LogOut, Package } from 'lucide-react';

export function Navigation() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { t } = useI18n();
  const user = useSelector((state: RootState) => state.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/auth/login');
  };

  return (
    <nav className="bg-slate-800/80 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-40">
      <div className="container max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl text-white hover:text-blue-400 transition-colors">
            <Package className="w-6 h-6" />
            <span>Product Manager</span>
          </Link>

          <div className="hidden sm:flex gap-6">
            <Link
              href="/dashboard"
              className="text-slate-300 hover:text-white transition-colors text-sm font-medium"
            >
              {t('nav.dashboard')}
            </Link>
            <Link
              href="/products"
              className="text-slate-300 hover:text-white transition-colors text-sm font-medium"
            >
              {t('nav.products')}
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <span className="hidden sm:block text-sm text-slate-300">
              {user.name}
            </span>
          )}
          
          <LanguageSwitcher />

          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="gap-2 bg-red-600/10 border-red-500/20 text-red-400 hover:bg-red-600/20"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">{t('nav.logout')}</span>
          </Button>
        </div>
      </div>
    </nav>
  );
}
