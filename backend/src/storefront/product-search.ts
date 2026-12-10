import type { Prisma } from '../../generated/prisma/client';

// Each word may match a different field, while every word must be present.
export function productSearchWhere(search: string): Prisma.ProductWhereInput {
  const words = search.trim().split(/\s+/u).filter(Boolean);
  return {
    AND: words.map(word => ({
      OR: [
        { name: { contains: word, mode: 'insensitive' } },
        { description: { contains: word, mode: 'insensitive' } },
        { story: { contains: word, mode: 'insensitive' } },
        { tags: { some: { tag: { OR: [
          { name: { contains: word, mode: 'insensitive' } },
          { slug: { contains: word, mode: 'insensitive' } },
        ] } } } },
        { categories: { some: { category: { OR: [
          { name: { contains: word, mode: 'insensitive' } },
          { slug: { contains: word, mode: 'insensitive' } },
        ] } } } },
        { variants: { some: { OR: [
          { sku: { contains: word, mode: 'insensitive' } },
          { selections: { some: { value: { label: { contains: word, mode: 'insensitive' } } } } },
        ] } } },
      ],
    })),
  };
}
