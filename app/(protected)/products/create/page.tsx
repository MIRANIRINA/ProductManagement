import { Metadata } from 'next';
import { ProductForm } from '@/components/ProductForm';

export const metadata: Metadata = {
  title: 'Create Product | Product Management System',
  description: 'Create a new product',
};

export default function CreateProductPage() {
  return (
    <div className="py-8">
      <ProductForm />
    </div>
  );
}
