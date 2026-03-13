'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Link from 'next/link';
import { RootState, AppDispatch } from '@/store/store';
import { fetchProducts, deleteProduct } from '@/store/thunks/productThunks';
import { removeProduct } from '@/store/slices/productsSlice';
import { useI18n } from '@/hooks/useI18n';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Search, Trash2, Edit, Package, Lock } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function ProductsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useI18n();
  const token = useSelector((state: RootState) => state.auth.token);
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const products = useSelector((state: RootState) => state.products.items);
  const loading = useSelector((state: RootState) => state.products.loading);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (token) {
      dispatch(fetchProducts({ token }));
    }
  }, [dispatch, token]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (token) {
      if (query.trim()) {
        dispatch(fetchProducts({ token, query }));
      } else {
        dispatch(fetchProducts({ token }));
      }
    }
  }, [dispatch, token]);

  const handleDelete = async (productId: string) => {
    if (!token) return;
    setDeleting(true);
    try {
      await dispatch(deleteProduct({ token, id: productId })).unwrap();
      dispatch(removeProduct(productId));
      setDeleteItemId(null);
    } catch (error) {
      console.error('Delete failed:', error);
    } finally {
      setDeleting(false);
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white">{t('products.title')}</h1>
          <p className="text-slate-400 mt-1">Manage and organize all your products</p>
        </div>
        <Link href="/products/create">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2 w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            {t('products.createNew')}
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <Input
          placeholder={t('products.search')}
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500"
        />
      </div>

      {/* Products List */}
      {loading ? (
        <Card className="bg-slate-800/50 border-slate-700/50 p-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-slate-700 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">{t('products.loading')}</p>
          </div>
        </Card>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const isOwner = currentUser?.id === product.userId;
            return (
            <Card
              key={product.id}
              className="bg-slate-800/50 border-slate-700/50 p-6 hover:border-slate-600 transition-colors group"
            >
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-white mb-1 group-hover:text-blue-400 transition-colors">
                  {product.name}
                </h3>
                <p className="text-sm text-blue-400 font-medium">{product.category}</p>
              </div>

              <p className="text-slate-300 text-sm line-clamp-2 mb-4">{product.description}</p>

              <div className="grid grid-cols-2 gap-4 mb-6 pb-6 border-b border-slate-700">
                <div>
                  <p className="text-xs text-slate-400 mb-1">Price</p>
                  <p className="text-xl font-bold text-blue-400">${product.price.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Stock</p>
                  <p className={`text-xl font-bold ${
                    product.stock > 10 ? 'text-green-400' :
                    product.stock > 0 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {product.stock}
                  </p>
                </div>
              </div>

              {/* Owner badge */}
              <div className="mb-4 pb-4 border-b border-slate-700">
                <p className="text-xs text-slate-400">
                  {isOwner ? (
                    <span className="text-blue-400 font-medium">You own this product</span>
                  ) : (
                    <span>Published by another user</span>
                  )}
                </p>
              </div>

              {/* Action buttons - only show edit/delete for owners */}
              <div className="flex gap-2">
                {isOwner ? (
                  <>
                    <Link href={`/products/${product.id}`} className="flex-1">
                      <Button
                        variant="outline"
                        className="w-full bg-blue-600/10 border-blue-500/20 text-blue-400 hover:bg-blue-600/20"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        {t('products.edit')}
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      onClick={() => setDeleteItemId(product.id)}
                      className="bg-red-600/10 border-red-500/20 text-red-400 hover:bg-red-600/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="outline"
                    disabled
                    className="w-full bg-slate-700/50 border-slate-600/50 text-slate-500 cursor-not-allowed"
                  >
                    <Lock className="w-4 h-4 mr-2" />
                    Owned by another user
                  </Button>
                )}
              </div>
            </Card>
            );
          })}
        </div>
      ) : (
        <Card className="bg-slate-800/50 border-slate-700/50 p-12 text-center">
          <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-4">
            {searchQuery ? t('products.noProducts') : 'No products yet'}
          </p>
          {!searchQuery && (
            <Link href="/products/create">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                <Plus className="w-4 h-4" />
                {t('products.createNew')}
              </Button>
            </Link>
          )}
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteItemId} onOpenChange={(open) => !open && setDeleteItemId(null)}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Product</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              {t('products.deleteConfirm')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteItemId && handleDelete(deleteItemId)}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
