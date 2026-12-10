import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';
import { Roles } from '../auth/access';
import { parse } from '../auth/contracts';
import { NewsletterService } from '../newsletter/newsletter.service';
import { BlogsService } from './blogs.service';

const idSchema = z.string().uuid();
const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(160)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only.');

const coverUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    value => !value || /^https?:\/\/.+/.test(value) || value.startsWith('/'),
    'Enter a valid image URL.',
  );

const createBlogSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required.').max(180),
    slug: slugSchema.optional().or(z.literal('')).transform(v => (v ? v : undefined)),
    excerpt: z.string().trim().min(1, 'Excerpt is required.').max(500),
    content: z.string().trim().min(1, 'Content is required.').max(100000),
    coverImageUrl: coverUrlSchema.nullable().optional(),
    coverImagePublicId: z.string().trim().max(300).nullable().optional(),
    category: z.string().trim().max(80).nullable().optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
    authorName: z.string().trim().max(100).nullable().optional(),
    status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
    metaTitle: z.string().trim().max(180).nullable().optional(),
    metaDescription: z.string().trim().max(400).nullable().optional(),
  })
  .strict();

const updateBlogSchema = createBlogSchema.partial().strict();

const listQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
    status: z.enum(['all', 'DRAFT', 'PUBLISHED']).default('all'),
    search: z.string().trim().max(120).optional(),
  })
  .strict();

const uploadLimit = (() => {
  const value = Number(process.env.CATEGORY_IMAGE_MAX_BYTES ?? 5 * 1024 * 1024);
  return Number.isInteger(value) && value >= 1024 && value <= 20 * 1024 * 1024 ? value : 5 * 1024 * 1024;
})();

@Roles('ADMIN')
@Controller('admin/blogs')
export class AdminBlogsController {
  constructor(
    private readonly blogs: BlogsService,
    private readonly newsletter: NewsletterService,
  ) {}

  @Get()
  list(@Query() query: unknown) {
    return this.blogs.adminList(parse(listQuerySchema, query));
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.blogs.adminDetail(parse(idSchema, id));
  }

  @Post()
  create(@Body() body: unknown) {
    return this.blogs.adminCreate(parse(createBlogSchema, body));
  }

  @Post('upload-cover')
  @UseInterceptors(FileInterceptor('image', { limits: { files: 1, fileSize: uploadLimit } }))
  uploadCover(@UploadedFile() file: Express.Multer.File) {
    return this.blogs.uploadCoverAsset(file);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: unknown) {
    return this.blogs.adminUpdate(parse(idSchema, id), parse(updateBlogSchema, body));
  }

  @Post(':id/cover')
  @UseInterceptors(FileInterceptor('image', { limits: { files: 1, fileSize: uploadLimit } }))
  replaceCover(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
    return this.blogs.adminUploadCover(parse(idSchema, id), file);
  }

  @Delete(':id/cover')
  removeCover(@Param('id') id: string) {
    return this.blogs.adminRemoveCover(parse(idSchema, id));
  }

  @Post(':id/notify-subscribers')
  notifySubscribers(@Param('id') id: string, @Body() body: unknown) {
    const parsed = parse(z.object({ force: z.boolean().optional() }).strict().optional(), body);
    return this.newsletter.sendNewBlogToSubscribers(parse(idSchema, id), parsed?.force ?? false);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.blogs.adminDelete(parse(idSchema, id));
  }
}
