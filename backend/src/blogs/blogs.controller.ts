import { Controller, Get, Param, Query } from '@nestjs/common';
import { z } from 'zod';
import { Public } from '../auth/access';
import { parse } from '../auth/contracts';
import { BlogsService } from './blogs.service';

const publicListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(30).default(9),
    category: z.string().trim().max(80).optional(),
    search: z.string().trim().max(120).optional(),
  })
  .strict();

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(160)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

@Public()
@Controller('blogs')
export class BlogsController {
  constructor(private readonly blogs: BlogsService) {}

  @Get()
  list(@Query() query: unknown) {
    return this.blogs.publicList(parse(publicListQuerySchema, query));
  }

  @Get(':slug')
  bySlug(@Param('slug') slug: string) {
    return this.blogs.publicBySlug(parse(slugSchema, slug));
  }
}
