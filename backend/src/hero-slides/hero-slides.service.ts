import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CategoryImageService, type CategoryImage } from '../categories/category-image.service';

export type HeroSlideInput = {
  title?: string;
  tag?: string | null;
  pricePaise?: number | null;
  description?: string | null;
  imageUrl?: string;
  mobileImageUrl?: string | null;
  ctaLabel?: string;
  ctaHref?: string;
  position?: number;
  isActive?: boolean;
};

@Injectable()
export class HeroSlidesService {
  constructor(private readonly db: PrismaService, private readonly images: CategoryImageService) {}

  list() { return this.db.heroSlide.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'desc' }] }); }
  publicList() {
    return this.db.heroSlide.findMany({ where: { isActive: true }, orderBy: [{ position: 'asc' }, { createdAt: 'desc' }], select: {
      id: true, title: true, tag: true, pricePaise: true, description: true, imageUrl: true, mobileImageUrl: true, ctaLabel: true, ctaHref: true,
    } });
  }
  async detail(id: string) {
    const slide = await this.db.heroSlide.findUnique({ where: { id } });
    if (!slide) throw new NotFoundException('Hero slide not found.');
    return slide;
  }

  async reorder(ids: string[]) {
    return this.db.$transaction(async tx => {
      const current = await tx.heroSlide.findMany({ select: { id: true } });
      const known = new Set(current.map(row => row.id));
      if (ids.length !== known.size || new Set(ids).size !== ids.length || ids.some(id => !known.has(id))) {
        throw new BadRequestException('Provide every current hero slide exactly once.');
      }
      for (const [position, id] of ids.entries()) await tx.heroSlide.update({ where: { id }, data: { position } });
      return tx.heroSlide.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'desc' }] });
    });
  }

  async create(input: HeroSlideInput, files: { desktopImage?: Express.Multer.File[]; mobileImage?: Express.Multer.File[] }) {
    let desktop: CategoryImage | undefined;
    let mobile: CategoryImage | undefined;
    try {
      if (files.desktopImage?.[0]) desktop = await this.images.upload(files.desktopImage[0]);
      if (files.mobileImage?.[0]) mobile = await this.images.upload(files.mobileImage[0]);
      const imageUrl = desktop?.url ?? input.imageUrl;
      if (!imageUrl) throw new BadRequestException('Desktop Image is required.');
      return await this.db.heroSlide.create({ data: {
        title: input.title!, tag: input.tag || null, pricePaise: input.pricePaise ?? null, description: input.description || null, imageUrl, imagePublicId: desktop?.publicId ?? null,
        mobileImageUrl: (mobile?.url ?? input.mobileImageUrl) || null,
        mobileImagePublicId: mobile?.publicId ?? null, ctaLabel: input.ctaLabel ?? 'Shop Now',
        ctaHref: input.ctaHref ?? '/shop', position: input.position ?? 0, isActive: input.isActive ?? false,
      } });
    } catch (error) {
      await Promise.all([this.images.remove(desktop?.publicId), this.images.remove(mobile?.publicId)]);
      throw error;
    }
  }

  async update(id: string, input: HeroSlideInput, files: { desktopImage?: Express.Multer.File[]; mobileImage?: Express.Multer.File[] }) {
    const old = await this.detail(id);
    let desktop: CategoryImage | undefined;
    let mobile: CategoryImage | undefined;
    try {
      if (files.desktopImage?.[0]) desktop = await this.images.upload(files.desktopImage[0]);
      if (files.mobileImage?.[0]) mobile = await this.images.upload(files.mobileImage[0]);
      const saved = await this.db.heroSlide.update({ where: { id }, data: {
        ...input,
        ...(desktop ? { imageUrl: desktop.url, imagePublicId: desktop.publicId } : input.imageUrl !== undefined ? { imagePublicId: null } : {}),
        ...(mobile ? { mobileImageUrl: mobile.url, mobileImagePublicId: mobile.publicId } : input.mobileImageUrl !== undefined ? { mobileImageUrl: input.mobileImageUrl || null, mobileImagePublicId: null } : {}),
        ...(input.description !== undefined ? { description: input.description || null } : {}),
        ...(input.tag !== undefined ? { tag: input.tag || null } : {}),
      } });
      if (desktop || input.imageUrl !== undefined) await this.images.remove(old.imagePublicId);
      if (mobile || input.mobileImageUrl !== undefined) await this.images.remove(old.mobileImagePublicId);
      return saved;
    } catch (error) {
      await Promise.all([this.images.remove(desktop?.publicId), this.images.remove(mobile?.publicId)]);
      throw error;
    }
  }

  async remove(id: string) {
    const old = await this.detail(id);
    await this.db.heroSlide.delete({ where: { id } });
    await Promise.all([this.images.remove(old.imagePublicId), this.images.remove(old.mobileImagePublicId)]);
    return { deleted: true };
  }
}
