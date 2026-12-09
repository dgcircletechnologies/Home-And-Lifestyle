import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import type { CreateSocialLinkInput, UpdateSocialLinkInput } from './social-links.contracts';

@Injectable()
export class SocialLinksService {
  constructor(private readonly prisma: PrismaService) {}

  listPublic() {
    return this.prisma.socialLink.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        platform: true,
        url: true,
        sortOrder: true,
      },
    });
  }

  listAdmin() {
    return this.prisma.socialLink.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  create(input: CreateSocialLinkInput) {
    return this.prisma.socialLink.create({
      data: {
        platform: input.platform,
        url: input.url,
        isActive: input.isActive,
        sortOrder: input.sortOrder,
      },
    });
  }

  async update(id: string, input: UpdateSocialLinkInput) {
    const existing = await this.prisma.socialLink.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Social link not found.');
    return this.prisma.socialLink.update({
      where: { id },
      data: {
        ...(input.platform !== undefined ? { platform: input.platform } : {}),
        ...(input.url !== undefined ? { url: input.url } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.socialLink.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Social link not found.');
    await this.prisma.socialLink.delete({ where: { id } });
    return { ok: true, id };
  }
}
