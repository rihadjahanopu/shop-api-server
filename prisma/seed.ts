import { PrismaClient, UserRole, ProductStatus, OrderStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing records
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned up existing database data.');

  // Hash default password
  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // 1. Create Users
  const adminUser = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@example.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  });

  const normalUser = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'user@example.com',
      password: hashedPassword,
      role: UserRole.USER,
    },
  });

  console.log(`👤 Users created: Admin (${adminUser.email}), User (${normalUser.email})`);

  // 2. Create Categories
  const electronicsCategory = await prisma.category.create({
    data: {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Gadgets, laptops, smartphones and accessories',
    },
  });

  const booksCategory = await prisma.category.create({
    data: {
      name: 'Books',
      slug: 'books',
      description: 'Tech, fiction, non-fiction and educational books',
    },
  });

  const clothingCategory = await prisma.category.create({
    data: {
      name: 'Clothing',
      slug: 'clothing',
      description: 'Apparel, footwear and fashion items',
    },
  });

  console.log('📦 Categories created: Electronics, Books, Clothing');

  // 3. Create Products
  const product1 = await prisma.product.create({
    data: {
      title: 'Pro Laptop 16-inch',
      slug: 'pro-laptop-16-inch',
      description: 'High performance laptop powered by latest processor with 32GB RAM.',
      price: 1999.99,
      stock: 15,
      imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8',
      status: ProductStatus.ACTIVE,
      categoryId: electronicsCategory.id,
      sellerId: adminUser.id,
    },
  });

  const product2 = await prisma.product.create({
    data: {
      title: 'Noise Cancelling Headphones',
      slug: 'noise-cancelling-headphones',
      description: 'Wireless over-ear headphones with active noise cancellation.',
      price: 299.99,
      stock: 30,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
      status: ProductStatus.ACTIVE,
      categoryId: electronicsCategory.id,
      sellerId: adminUser.id,
    },
  });

  const product3 = await prisma.product.create({
    data: {
      title: 'Clean Code Developer Guide',
      slug: 'clean-code-developer-guide',
      description: 'A comprehensive handbook of agile software craftsmanship.',
      price: 49.99,
      stock: 100,
      imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c',
      status: ProductStatus.ACTIVE,
      categoryId: booksCategory.id,
      sellerId: adminUser.id,
    },
  });

  console.log('🛍️ Products created: Laptop, Headphones, Book');

  // 4. Create Reviews
  await prisma.review.create({
    data: {
      rating: 5,
      comment: 'Excellent laptop! Outstanding performance and build quality.',
      productId: product1.id,
      userId: normalUser.id,
    },
  });

  await prisma.review.create({
    data: {
      rating: 4,
      comment: 'Great sound quality and battery life.',
      productId: product2.id,
      userId: normalUser.id,
    },
  });

  console.log('⭐ Reviews created');

  // 5. Create Orders
  await prisma.order.create({
    data: {
      quantity: 1,
      totalAmount: 1999.99,
      status: OrderStatus.PAID,
      shippingAddress: '123 Main Street, New York, NY 10001',
      userId: normalUser.id,
      productId: product1.id,
    },
  });

  await prisma.order.create({
    data: {
      quantity: 2,
      totalAmount: 599.98,
      status: OrderStatus.PENDING,
      shippingAddress: '123 Main Street, New York, NY 10001',
      userId: normalUser.id,
      productId: product2.id,
    },
  });

  console.log('🛒 Orders created');
  console.log('✅ Database seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
