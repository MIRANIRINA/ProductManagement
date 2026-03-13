import type { UserWithPassword, Product } from '@/types';

// In-memory data store
export interface MockDatabase {
  users: Map<string, UserWithPassword>;
  products: Map<string, Product>;
  userNextId: number;
  productNextId: number;
}

// Initialize mock database with some sample data
let db: MockDatabase = {
  users: new Map(),
  products: new Map(),
  userNextId: 1,
  productNextId: 1,
};

// Helper to generate IDs
function generateUserId(): string {
  return `user_${db.userNextId++}`;
}

function generateProductId(): string {
  return `prod_${db.productNextId++}`;
}

// User operations
export function createUser(email: string, name: string, password: string): UserWithPassword {
  const user: UserWithPassword = {
    id: generateUserId(),
    email,
    name,
    password,
    createdAt: new Date().toISOString(),
  };

  db.users.set(user.id, user);
  return user;
}

export function getUserByEmail(email: string): UserWithPassword | undefined {
  for (const user of db.users.values()) {
    if (user.email === email) {
      return user;
    }
  }
  return undefined;
}

export function getUserById(userId: string): UserWithPassword | undefined {
  return db.users.get(userId);
}

export function userExists(email: string): boolean {
  return getUserByEmail(email) !== undefined;
}

// Product operations
export function createProduct(data: {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  userId: string;
}): Product {
  const product: Product = {
    id: generateProductId(),
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.products.set(product.id, product);
  return product;
}

export function getProductById(productId: string): Product | undefined {
  return db.products.get(productId);
}

export function getProductsByUserId(userId: string): Product[] {
  return Array.from(db.products.values()).filter(p => p.userId === userId);
}

export function getAllProducts(): Product[] {
  return Array.from(db.products.values());
}

export function updateProduct(productId: string, updates: Partial<Product>): Product | undefined {
  const product = db.products.get(productId);
  if (!product) return undefined;

  const updated: Product = {
    ...product,
    ...updates,
    id: product.id, // Preserve ID
    userId: product.userId, // Preserve user ID
    createdAt: product.createdAt, // Preserve creation time
    updatedAt: new Date().toISOString(), // Update modification time
  };

  db.products.set(productId, updated);
  return updated;
}

export function deleteProduct(productId: string): boolean {
  return db.products.delete(productId);
}

export function searchProducts(query: string): Product[] {
  const lowerQuery = query.toLowerCase();
  return Array.from(db.products.values()).filter(
    p =>
      p.name.toLowerCase().includes(lowerQuery) ||
      p.description.toLowerCase().includes(lowerQuery) ||
      p.category.toLowerCase().includes(lowerQuery)
  );
}

// Reset database (for testing)
export function resetDatabase(): void {
  db = {
    users: new Map(),
    products: new Map(),
    userNextId: 1,
    productNextId: 1,
  };
}

// Get database reference
export function getDatabase(): MockDatabase {
  return db;
}
