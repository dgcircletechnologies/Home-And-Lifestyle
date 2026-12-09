import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Public, Roles } from '../auth/access';
import { parse } from '../auth/contracts';
import {
  createSocialLinkSchema,
  socialLinkIdSchema,
  updateSocialLinkSchema,
} from './social-links.contracts';
import { SocialLinksService } from './social-links.service';

@Public()
@Controller('social-links')
export class PublicSocialLinksController {
  constructor(private readonly socialLinks: SocialLinksService) {}

  @Get()
  list() {
    return this.socialLinks.listPublic();
  }
}

@Roles('ADMIN')
@Controller('admin/social-links')
export class AdminSocialLinksController {
  constructor(private readonly socialLinks: SocialLinksService) {}

  @Get()
  list() {
    return this.socialLinks.listAdmin();
  }

  @Post()
  create(@Body() body: unknown) {
    return this.socialLinks.create(parse(createSocialLinkSchema, body));
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: unknown) {
    return this.socialLinks.update(parse(socialLinkIdSchema, id), parse(updateSocialLinkSchema, body));
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.socialLinks.remove(parse(socialLinkIdSchema, id));
  }
}
