'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const categorySchema = z.object({
  name: z.string().min(2, { message: 'Nom requis' }),
  description: z.string().optional(),
  parentId: z.string().optional(),
});

export async function getCategories() {
  return prisma.category.findMany({
    include: {
      parent: true,
      _count: { select: { products: true, children: true } }
    },
    orderBy: { name: 'asc' }
  });
}

// Simple slug generator
function generateSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}

export async function createCategory(formData: FormData) {
  try {
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const parentId = formData.get('parentId') as string;

    const validated = categorySchema.parse({ name, description, parentId });
    
    // Check if slug exists, append random if needed
    let slug = generateSlug(name);
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Math.floor(Math.random() * 1000)}`;
    }

    await prisma.category.create({
      data: {
        name: validated.name,
        slug,
        description: validated.description,
        parentId: validated.parentId || null,
      }
    });

    revalidatePath('/dashboard/products');
    return { success: true };
  } catch (error) {
    return { error: 'Erreur lors de la création de la catégorie.' };
  }
}
