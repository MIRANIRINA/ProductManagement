'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { AppDispatch, RootState } from '@/store/store';
import { createProduct, updateProduct } from '@/store/thunks/productThunks';
import { addProduct, updateProductInList } from '@/store/slices/productsSlice';
import { useI18n } from '@/hooks/useI18n';
import { Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Spinner } from '@/components/ui/spinner';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface ProductFormProps {
  product?: Product;
  isEditing?: boolean;
}

export function ProductForm({ product, isEditing = false }: ProductFormProps) {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { t } = useI18n();
  const token = useSelector((state: RootState) => state.auth.token);
  const currentUser = useSelector((state: RootState) => state.auth.user);
  
  const isOwner = product && currentUser ? product.userId === currentUser.id : true; // Allow create for all
  
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price.toString() || '',
    stock: product?.stock.toString() || '',
    category: product?.category || '',
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!token) {
      setError('No authentication token');
      setLoading(false);
      return;
    }

    // Check ownership for editing
    if (isEditing && !isOwner) {
      setError('You are not authorized to edit this product');
      setLoading(false);
      return;
    }

    try {
      const data = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        category: formData.category,
      };

      if (isEditing && product) {
        const result = await dispatch(
          updateProduct({ token, id: product.id, data })
        ).unwrap();
        dispatch(updateProductInList(result));
        router.push(`/products/${product.id}`);
      } else {
        const result = await dispatch(
          createProduct({ token, data })
        ).unwrap();
        dispatch(addProduct(result));
        router.push('/products');
      }
    } catch (err) {
      setError(typeof err === 'string' ? err : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <Link href={isEditing ? `/products/${product?.id}` : '/products'} className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-6">
        <ArrowLeft className="w-4 h-4" />
        {t('common.back')}
      </Link>

      <form onSubmit={handleSubmit} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-8 space-y-6">
        <h2 className="text-2xl font-bold text-white">
          {isEditing ? t('products.update') : t('products.create')}
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-slate-200">{t('products.name')}</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="text-slate-200">{t('products.category')}</Label>
            <Input
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-slate-200">{t('products.description')}</Label>
          <Textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={4}
            className="bg-slate-700 border-slate-600 text-white placeholder-slate-400 resize-none"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="price" className="text-slate-200">{t('products.price')}</Label>
            <Input
              id="price"
              name="price"
              type="number"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={handleChange}
              required
              className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="stock" className="text-slate-200">{t('products.stock')}</Label>
            <Input
              id="stock"
              name="stock"
              type="number"
              min="0"
              value={formData.stock}
              onChange={handleChange}
              required
              className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-6">
          <Button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? (
              <>
                <Spinner className="mr-2" />
                {t('common.loading')}
              </>
            ) : (
              t('products.save')
            )}
          </Button>
          <Link href={isEditing ? `/products/${product?.id}` : '/products'} className="flex-1">
            <Button
              type="button"
              variant="outline"
              className="w-full bg-slate-700/50 border-slate-600 text-slate-200 hover:bg-slate-600"
            >
              {t('products.cancel')}
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
