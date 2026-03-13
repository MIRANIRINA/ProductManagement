'use client';

import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Link from 'next/link';
import { RootState, AppDispatch } from '@/store/store';
import { fetchProducts } from '@/store/thunks/productThunks';
import { useI18n } from '@/hooks/useI18n';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, Package } from 'lucide-react';

export default function DashboardPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useI18n();
  const user = useSelector((state: RootState) => state.auth.user);
  const token = useSelector((state: RootState) => state.auth.token);
  const products = useSelector((state: RootState) => state.products.items);
  const loading = useSelector((state: RootState) => state.products.loading);

  useEffect(() => {
    if (token) {
      dispatch(fetchProducts({ token, userOnly: true }));
    }
  }, [dispatch, token]);

  const stats = [
    {
      label: t('dashboard.totalProducts'),
      value: products.length,
      icon: Package,
      color: 'bg-blue-500/10 text-blue-400',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">{t('dashboard.title')}</h1>
          <p className="text-slate-400">{t('dashboard.welcome')}, {user?.name}!</p>
        </div>
        <Link href="/products/create">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2 w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            {t('products.createNew')}
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="bg-slate-800/50 border-slate-700/50 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recent Products */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-6">{t('dashboard.myProducts')}</h2>
        
        {loading ? (
          <Card className="bg-slate-800/50 border-slate-700/50 p-12">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-slate-700 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-400">{t('products.loading')}</p>
            </div>
          </Card>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.slice(0, 6).map((product) => (
              <Card key={product.id} className="bg-slate-800/50 border-slate-700/50 p-6 hover:border-slate-600 transition-colors">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-white mb-1">{product.name}</h3>
                  <p className="text-sm text-slate-400">{product.category}</p>
                </div>
                <p className="text-slate-300 text-sm line-clamp-2 mb-4">{product.description}</p>
                <div className="flex justify-between items-center mb-4 pt-4 border-t border-slate-700">
                  <div>
                    <p className="text-xs text-slate-400">Price</p>
                    <p className="text-lg font-semibold text-blue-400">${product.price.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Stock</p>
                    <p className="text-lg font-semibold text-slate-300">{product.stock}</p>
                  </div>
                </div>
                <Link href={`/products/${product.id}`}>
                  <Button variant="outline" className="w-full bg-slate-700/50 border-slate-600 text-slate-200 hover:bg-slate-600">
                    {t('products.view')}
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-slate-800/50 border-slate-700/50 p-12 text-center">
            <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 mb-4">{t('products.noProducts')}</p>
            <Link href="/products/create">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                {t('products.createNew')}
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
}
