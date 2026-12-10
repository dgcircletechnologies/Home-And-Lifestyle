import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { BlogPost, BlogPostStatus } from '../../generated/prisma/client';
import { CategoryImageService } from '../categories/category-image.service';
import { PrismaService } from '../prisma.service';

export type BlogInput = {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverImageUrl?: string | null;
  coverImagePublicId?: string | null;
  category?: string | null;
  tags?: string[];
  authorName?: string | null;
  status?: BlogPostStatus;
  metaTitle?: string | null;
  metaDescription?: string | null;
};

const publicFields = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  content: true,
  coverImageUrl: true,
  category: true,
  tags: true,
  authorName: true,
  readTimeMinutes: true,
  status: true,
  publishedAt: true,
  metaTitle: true,
  metaDescription: true,
  newsletterNotifiedAt: true,
  newsletterNotifiedCount: true,
  createdAt: true,
  updatedAt: true,
} as const;

const cardFields = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  coverImageUrl: true,
  category: true,
  tags: true,
  authorName: true,
  readTimeMinutes: true,
  status: true,
  publishedAt: true,
  newsletterNotifiedAt: true,
  newsletterNotifiedCount: true,
  createdAt: true,
  updatedAt: true,
} as const;

function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
  return base || 'journal-entry';
}

export function computeReadTime(content: string): number {
  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~\-|]/g, ' ')
    .trim();
  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function normalizeTags(tags?: string[]): string[] {
  if (!tags?.length) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= 10) break;
  }
  return out;
}

@Injectable()
export class BlogsService {
  constructor(
    private readonly db: PrismaService,
    private readonly images: CategoryImageService,
  ) {}

  private async ensureUniqueAutoSlug(base: string): Promise<string> {
    let candidate = slugify(base);
    let suffix = 2;
    while (await this.db.blogPost.findUnique({ where: { slug: candidate }, select: { id: true } })) {
      candidate = `${slugify(base)}-${suffix++}`;
    }
    return candidate;
  }

  private async existing(id: string): Promise<BlogPost> {
    const post = await this.db.blogPost.findUnique({ where: { id } });
    if (!post) throw new NotFoundException({ code: 'BLOG_NOT_FOUND', message: 'Blog post not found.' });
    return post;
  }

  async adminList(query: { page: number; pageSize: number; status: 'all' | BlogPostStatus; search?: string }) {
    const search = query.search?.trim();
    const where = {
      ...(query.status !== 'all' ? { status: query.status } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' as const } },
              { slug: { contains: search, mode: 'insensitive' as const } },
              { category: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      this.db.blogPost.findMany({
        where,
        select: cardFields,
        orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.db.blogPost.count({ where }),
    ]);
    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    };
  }

  async adminDetail(id: string) {
    return this.existing(id);
  }

  async adminCreate(input: BlogInput) {
    const slug = input.slug?.trim()
      ? input.slug.trim()
      : await this.ensureUniqueAutoSlug(input.title);

    if (input.slug?.trim()) {
      const taken = await this.db.blogPost.findUnique({ where: { slug }, select: { id: true } });
      if (taken) {
        throw new ConflictException({
          code: 'BLOG_SLUG_TAKEN',
          message: 'Another blog post already uses this slug.',
          fields: { slug: ['This slug is already in use.'] },
        });
      }
    }

    const status: BlogPostStatus = input.status ?? 'DRAFT';
    const publishedAt = status === 'PUBLISHED' ? new Date() : null;
    const authorName = input.authorName?.trim() || 'Home & Lifestyle Editorial';

    return this.db.blogPost.create({
      data: {
        title: input.title,
        slug,
        excerpt: input.excerpt,
        content: input.content,
        coverImageUrl: input.coverImageUrl?.trim() || null,
        coverImagePublicId: input.coverImagePublicId?.trim() || null,
        category: input.category?.trim() || null,
        tags: normalizeTags(input.tags),
        authorName,
        readTimeMinutes: computeReadTime(input.content),
        status,
        publishedAt,
        metaTitle: input.metaTitle?.trim() || null,
        metaDescription: input.metaDescription?.trim() || null,
      },
      select: publicFields,
    });
  }

  async adminUpdate(id: string, input: Partial<BlogInput>) {
    const current = await this.existing(id);

    if (input.slug !== undefined && input.slug !== current.slug) {
      const taken = await this.db.blogPost.findUnique({ where: { slug: input.slug }, select: { id: true } });
      if (taken && taken.id !== id) {
        throw new ConflictException({
          code: 'BLOG_SLUG_TAKEN',
          message: 'Another blog post already uses this slug.',
          fields: { slug: ['This slug is already in use.'] },
        });
      }
    }

    const nextStatus = input.status ?? current.status;
    const nextPublishedAt =
      nextStatus === 'PUBLISHED' ? current.publishedAt ?? new Date() : current.publishedAt;

    const coverReplaced =
      input.coverImageUrl !== undefined &&
      input.coverImageUrl !== current.coverImageUrl &&
      current.coverImagePublicId;

    const updated = await this.db.blogPost.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.excerpt !== undefined ? { excerpt: input.excerpt } : {}),
        ...(input.content !== undefined
          ? { content: input.content, readTimeMinutes: computeReadTime(input.content) }
          : {}),
        ...(input.coverImageUrl !== undefined
          ? {
              coverImageUrl: input.coverImageUrl?.trim() || null,
              ...(input.coverImagePublicId !== undefined
                ? { coverImagePublicId: input.coverImagePublicId?.trim() || null }
                : !input.coverImageUrl?.trim()
                  ? { coverImagePublicId: null }
                  : {}),
            }
          : {}),
        ...(input.category !== undefined ? { category: input.category?.trim() || null } : {}),
        ...(input.tags !== undefined ? { tags: normalizeTags(input.tags) } : {}),
        ...(input.authorName !== undefined
          ? { authorName: input.authorName?.trim() || 'Home & Lifestyle Editorial' }
          : {}),
        ...(input.status !== undefined ? { status: nextStatus, publishedAt: nextPublishedAt } : {}),
        ...(input.metaTitle !== undefined ? { metaTitle: input.metaTitle?.trim() || null } : {}),
        ...(input.metaDescription !== undefined
          ? { metaDescription: input.metaDescription?.trim() || null }
          : {}),
      },
      select: publicFields,
    });

    if (coverReplaced && current.coverImagePublicId !== updated.coverImageUrl) {
      await this.images.remove(current.coverImagePublicId);
    }

    return updated;
  }

  async uploadCoverAsset(file: Express.Multer.File) {
    const uploaded = await this.images.upload(file, 'category');
    return { url: uploaded.url, publicId: uploaded.publicId };
  }

  async adminUploadCover(id: string, file: Express.Multer.File) {
    const current = await this.existing(id);
    const uploaded = await this.images.upload(file, 'category');
    try {
      const updated = await this.db.blogPost.update({
        where: { id },
        data: { coverImageUrl: uploaded.url, coverImagePublicId: uploaded.publicId },
        select: publicFields,
      });
      if (current.coverImagePublicId) {
        await this.images.remove(current.coverImagePublicId);
      }
      return updated;
    } catch (error) {
      await this.images.remove(uploaded.publicId);
      throw error;
    }
  }

  async adminRemoveCover(id: string) {
    const current = await this.existing(id);
    const updated = await this.db.blogPost.update({
      where: { id },
      data: { coverImageUrl: null, coverImagePublicId: null },
      select: publicFields,
    });
    if (current.coverImagePublicId) {
      await this.images.remove(current.coverImagePublicId);
    }
    return updated;
  }

  async adminDelete(id: string) {
    const current = await this.existing(id);
    await this.db.blogPost.delete({ where: { id } });
    if (current.coverImagePublicId) {
      await this.images.remove(current.coverImagePublicId);
    }
    return { deleted: true, id };
  }

  async publicList(query: { page: number; pageSize: number; category?: string; search?: string }) {
    const search = query.search?.trim();
    const category = query.category?.trim();
    const where = {
      status: 'PUBLISHED' as const,
      ...(category ? { category: { equals: category, mode: 'insensitive' as const } } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' as const } },
              { excerpt: { contains: search, mode: 'insensitive' as const } },
              { category: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total, categoryRows] = await Promise.all([
      this.db.blogPost.findMany({
        where,
        select: cardFields,
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.db.blogPost.count({ where }),
      this.db.blogPost.findMany({
        where: { status: 'PUBLISHED', category: { not: null } },
        select: { category: true },
        distinct: ['category'],
        orderBy: { category: 'asc' },
      }),
    ]);

    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
      categories: categoryRows.map(r => r.category).filter((v): v is string => Boolean(v)),
    };
  }

  async publicBySlug(slug: string) {
    const post = await this.db.blogPost.findFirst({
      where: { slug, status: 'PUBLISHED' },
      select: publicFields,
    });
    if (!post) {
      throw new NotFoundException({ code: 'BLOG_NOT_FOUND', message: 'Article not found.' });
    }

    const related = await this.db.blogPost.findMany({
      where: {
        status: 'PUBLISHED',
        id: { not: post.id },
      },
      select: cardFields,
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: 3,
    });

    return { post, related };
  }
}
