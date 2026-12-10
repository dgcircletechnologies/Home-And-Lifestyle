import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { Public, Roles } from '../auth/access';
import { parse } from '../auth/contracts';
import { subscribeNewsletterSchema, unsubscribeTokenSchema } from './newsletter.contracts';
import { NewsletterService } from './newsletter.service';

@Public()
@Controller('newsletter')
export class PublicNewsletterController {
  constructor(private readonly newsletter: NewsletterService) {}

  @Post('subscribe')
  @HttpCode(200)
  subscribe(@Body() body: unknown) {
    return this.newsletter.subscribe(parse(subscribeNewsletterSchema, body));
  }

  @Get('unsubscribe')
  unsubscribe(@Query('token') token: string) {
    return this.newsletter.unsubscribe(parse(unsubscribeTokenSchema, token));
  }
}

@Roles('ADMIN')
@Controller('admin/newsletter')
export class AdminNewsletterController {
  constructor(private readonly newsletter: NewsletterService) {}

  @Get('subscribers')
  list() {
    return this.newsletter.listAdmin();
  }

  @Get('active-count')
  async activeCount() {
    const count = await this.newsletter.countActiveSubscribers();
    return { count };
  }
}
