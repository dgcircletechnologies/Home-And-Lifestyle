import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';
import { Public, Roles } from '../auth/access';
import { parse } from '../auth/contracts';
import { HeroSlidesService } from './hero-slides.service';

const id = z.string().uuid();
const imagePath = z.string().trim().max(1000).refine(value => /^https?:\/\/.+/.test(value) || value.startsWith('/'), 'Enter a valid image URL or path.');
const clearableImagePath = z.union([imagePath, z.literal(''), z.null()]).transform(value => value || null);
const slide = z.object({
  title: z.string().trim().min(1).max(160),
  tag: z.string().trim().max(40).nullable().optional(),
  pricePaise: z.number().int().positive().max(1000000000).refine(value => value % 100 === 0, 'Use a whole-INR price.').nullable().optional(),
  description: z.string().trim().max(500).nullable().optional(),
  imageUrl: imagePath.optional(),
  mobileImageUrl: clearableImagePath.optional(),
  ctaLabel: z.string().trim().min(1).max(60).optional(),
  ctaHref: z.string().trim().regex(/^\/(?!\/)/, 'Use an internal storefront path.').max(500).optional(),
  position: z.number().int().min(0).max(10000).optional(),
  isActive: z.boolean().optional(),
}).strict();
const patch = slide.partial();
const reorder = z.object({ ids: z.array(id).min(1).max(100) }).strict();
const uploadLimit = Number(process.env.CATEGORY_IMAGE_MAX_BYTES ?? 5 * 1024 * 1024);
const upload = FileFieldsInterceptor([{ name: 'desktopImage', maxCount: 1 }, { name: 'mobileImage', maxCount: 1 }], { limits: { files: 2, fileSize: uploadLimit } });
type Files = { desktopImage?: Express.Multer.File[]; mobileImage?: Express.Multer.File[] };
function payload(raw: string): unknown { try { return JSON.parse(raw); } catch { return null; } }

@Public() @Controller('storefront/hero-slides')
export class PublicHeroSlidesController {
  constructor(private readonly slides: HeroSlidesService) {}
  @Get() list() { return this.slides.publicList(); }
}

@Roles('ADMIN') @Controller('admin/hero-slides')
export class AdminHeroSlidesController {
  constructor(private readonly slides: HeroSlidesService) {}
  @Get() list() { return this.slides.list(); }
  @Put('reorder') reorder(@Body() body: unknown) { return this.slides.reorder(parse(reorder, body).ids); }
  @Get(':id') detail(@Param('id') value: string) { return this.slides.detail(parse(id, value)); }
  @Post() @UseInterceptors(upload) create(@Body('payload') raw: string, @UploadedFiles() files: Files) {
    return this.slides.create(parse(slide, payload(raw)), files ?? {});
  }
  @Patch(':id') @UseInterceptors(upload) update(@Param('id') value: string, @Body('payload') raw: string, @UploadedFiles() files: Files) {
    return this.slides.update(parse(id, value), parse(patch, payload(raw)), files ?? {});
  }
  @Delete(':id') remove(@Param('id') value: string) { return this.slides.remove(parse(id, value)); }
}
