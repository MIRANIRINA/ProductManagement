'use client';

import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useRouter } from 'next/navigation';
import { RootState, AppDispatch } from '@/store/store';
import { fetchProductById, deleteProduct } from '@/store/thunks/productThunks';
import { removeProduct } from '@/store/slices/productsSlice';
import { useI18n } from '@/hooks/useI18n';
import { Product } from '@/types';
import { ProductForm } from '@/components/ProductForm';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useI18n();
  const token = useSelector((state: RootState) => state.auth.token);
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOwner = product && currentUser ? product.userId === currentUser.id : false;

  useEffect(() => {
    if (!token || !params.id) return;

    setLoading(true);
    dispatch(fetchProductById({ token, id: params.id as string }))
      .unwrap()
      .then((data) => {
        setProduct(data);
        setError('');
      })
      .catch((err) => {
        setError(typeof err === 'string' ? err : 'Failed to load product');
        setProduct(null);
      })
      .finally(() => setLoading(false));
  }, [dispatch, token, params.id]);

  const handleDelete = async () => {
    if (!token || !product) return;
    setDeleting(true);
    try {
      await dispatch(deleteProduct({ token, id: product.id })).unwrap();
      dispatch(removeProduct(product.id));
      router.push('/products');
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Failed to delete product');
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  if (loading) {
    return (
      <Card className="bg-slate-800/50 border-slate-700/50 p-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-700 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">{t('products.loading')}</p>
        </div>
      </Card>
    );
  }

  if (error || !product) {
    return (
      <Card className="bg-slate-800/50 border-slate-700/50 p-12">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error || 'Product not found'}</p>
        </div>
      </Card>
    );
  }

  if (isEditing) {
    return (
      <div className="py-8">
        <ProductForm product={product} isEditing={true} />
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="max-w-2xl">
        <Card className="bg-slate-800/50 border-slate-700/50 p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-white mb-2">{product.name}</h1>
            <p className="text-blue-400 font-medium">{product.category}</p>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm text-slate-400 mb-2">Description</p>
              <p className="text-slate-200">{product.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-slate-400 mb-2">Price</p>
                <p className="text-3xl font-bold text-blue-400">${product.price.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-400 mb-2">Stock</p>
                <p className={`text-3xl font-bold ${
                  product.stock > 10 ? 'text-green-400' :
                  product.stock > 0 ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {product.stock}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-700">
              <div>
                <p className="text-xs text-slate-400 mb-1">Created</p>
                <p className="text-sm text-slate-200">
                  {new Date(product.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Last Updated</p>
                <p className="text-sm text-slate-200">
                  {new Date(product.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Ownership indicator */}
            <div className="pt-6 border-t border-slate-700">
              <p className="text-xs text-slate-400 mb-4">
                {isOwner ? (
                  <span className="text-blue-400 font-medium">You are the owner of this product</span>
                ) : (
                  <span className="text-slate-400">This product is owned by another user. You cannot edit or delete it.</span>
                )}
              </p>
            </div>

            {/* Action buttons */}
            <div className="pt-2 border-t border-slate-700 flex gap-3">
              {isOwner ? (
                <>
                  <Button
                    onClick={() => setIsEditing(true)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Edit Product
                  </Button>
                  <Button
                    onClick={() => setShowDeleteDialog(true)}
                    variant="outline"
                    className="bg-red-600/10 border-red-500/20 text-red-400 hover:bg-red-600/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </>
              ) : (
                <Button
                  disabled
                  className="w-full bg-slate-700/50 border-slate-600/50 text-slate-500 cursor-not-allowed"
                >
                  You cannot edit this product
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Product</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to delete this product? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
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
