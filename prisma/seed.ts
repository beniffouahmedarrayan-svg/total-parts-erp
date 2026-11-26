import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const Role = { SUPER_ADMIN: 'SUPER_ADMIN', CLIENT_B2B: 'CLIENT_B2B' };
const Currency = { MAD: 'MAD', USD: 'USD', EUR: 'EUR' };

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Super-Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@totalparts.ma' },
    update: {
      name: 'Super Admin',
      password: adminPassword,
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
    create: {
      email: 'admin@totalparts.ma',
      name: 'Super Admin',
      password: adminPassword,
      role: Role.SUPER_ADMIN,
    },
  });
  console.log(`Created Super-Admin: ${superAdmin.email}`);

  // 2. Create B2B Client User
  const clientPassword = await bcrypt.hash('client123', 10);
  const clientUser = await prisma.user.upsert({
    where: { email: 'client@entreprise.com' },
    update: {
      name: 'Garage Pro',
      password: clientPassword,
      role: Role.CLIENT_B2B,
      isActive: true,
    },
    create: {
      email: 'client@entreprise.com',
      name: 'Garage Pro',
      password: clientPassword,
      role: Role.CLIENT_B2B,
    },
  });
  
  // 3. Create Customer profile for the B2B Client
  const customer = await prisma.customer.upsert({
    where: { email: 'client@entreprise.com' },
    update: {
      companyName: 'Garage Pro SARL',
      contactName: 'Ahmed B.',
      phone: '+212 600-000000',
      address: '123 Zone Industrielle',
      city: 'Casablanca',
      country: 'Maroc',
      ice: '123456789012345',
      currency: Currency.MAD,
      userId: clientUser.id,
    },
    create: {
      companyName: 'Garage Pro SARL',
      contactName: 'Ahmed B.',
      email: 'client@entreprise.com',
      phone: '+212 600-000000',
      address: '123 Zone Industrielle',
      city: 'Casablanca',
      country: 'Maroc',
      ice: '123456789012345',
      currency: Currency.MAD,
      userId: clientUser.id,
    },
  });
  console.log(`Created B2B Customer: ${customer.companyName}`);

  // 4. Create Categories
  const category1 = await prisma.category.upsert({
    where: { slug: 'moteurs' },
    update: {},
    create: { name: 'Moteurs', slug: 'moteurs', description: 'Moteurs complets et pièces' },
  });
  
  const category2 = await prisma.category.upsert({
    where: { slug: 'carrosserie' },
    update: {},
    create: { name: 'Carrosserie', slug: 'carrosserie', description: 'Pièces de carrosserie' },
  });
  console.log('Created Categories');

  // 5. Create Suppliers
  const supplier1 = await prisma.supplier.create({
    data: {
      name: 'Ford OEM Parts',
      country: 'USA',
      currency: Currency.USD,
      email: 'sales@fordoem.com',
    },
  });

  const supplier2 = await prisma.supplier.create({
    data: {
      name: 'Cummins Europe',
      country: 'Allemagne',
      currency: Currency.EUR,
      email: 'b2b@cummins.eu',
    },
  });
  console.log('Created Suppliers');

  // 6. Create Products
  await prisma.product.upsert({
    where: { sku: 'ENG-FORD-001' },
    update: {},
    create: {
      name: 'Moteur Ford Transit 2.0 TDCi',
      sku: 'ENG-FORD-001',
      oemReference: 'F-123456',
      categoryId: category1.id,
      supplierId: supplier1.id,
      purchasePrice: 2500,
      sellingPrice: 35000,
      currency: Currency.MAD,
      quantity: 10,
      minStock: 2,
    },
  });

  await prisma.product.upsert({
    where: { sku: 'ENG-CUMM-001' },
    update: {},
    create: {
      name: 'Moteur Cummins ISF 3.8',
      sku: 'ENG-CUMM-001',
      oemReference: 'C-987654',
      categoryId: category1.id,
      supplierId: supplier2.id,
      purchasePrice: 4000,
      sellingPrice: 60000,
      currency: Currency.MAD,
      quantity: 5,
      minStock: 1,
    },
  });

  console.log('Created Products');
  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
