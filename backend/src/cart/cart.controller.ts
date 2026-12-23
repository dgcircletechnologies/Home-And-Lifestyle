import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { z } from 'zod';
import { Public, Roles, type AuthRequest } from '../auth/access';
import { parse } from '../auth/contracts';
import { CartService } from './cart.service';
import { PrismaService } from '../prisma.service';

const id = z.string().uuid();
const giftOptions = z.object({ giftWrapSelected: z.boolean(), giftMessage: z.string().trim().max(250).nullable().default(null) }).strict();
const item = z.object({ variantId: id, quantity: z.number().int().min(1).max(1000000), giftWrapSelected: z.boolean().optional(), giftMessage: z.string().trim().max(250).nullable().optional() }).strict();
const couponCode = z.string().trim().min(1).max(40).regex(/^[A-Za-z0-9_-]+$/).optional();
const summaryQuery = z.object({ couponCode }).strict();
const preview = z.object({ items: z.array(item).max(100), couponCode }).strict();

@Public() @Controller('cart/preview')
export class CartPreviewController {
  constructor(private readonly cart: CartService) {}
  @Post() calculate(@Body() body: unknown) { const input = parse(preview, body); return this.cart.preview(input.items, input.couponCode); }
}

@Roles('CUSTOMER') @Controller('checkout/preview')
export class CustomerCheckoutPreviewController {
  constructor(private readonly cart: CartService, private readonly db: PrismaService) {}
  @Post() async calculate(@Req() req: AuthRequest, @Body() body: unknown) {
    const input = parse(preview, body);
    const owner = await this.db.user.findUnique({ where: { id: req.user.id }, select: { customerId: true } });
    return this.cart.preview(input.items, input.couponCode, owner?.customerId);
  }
}

@Roles('CUSTOMER') @Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}
  @Get() get(@Req() req: AuthRequest, @Query() query: unknown) { return this.cart.get(req.user.id, parse(summaryQuery, query).couponCode); }
  @Post('items') add(@Req() req: AuthRequest, @Body() body: unknown) { return this.cart.add(req.user.id, parse(item, body)); }
  @Patch('items/:itemId') update(@Req() req: AuthRequest, @Param('itemId') itemId: string, @Body() body: unknown) { return this.cart.update(req.user.id, parse(id, itemId), parse(item.pick({ quantity: true }), body).quantity); }
  @Patch('items/:itemId/gift') gift(@Req() req: AuthRequest, @Param('itemId') itemId: string, @Body() body: unknown) { return this.cart.setGift(req.user.id, parse(id, itemId), parse(giftOptions, body)); }
  @Delete('items/:itemId') remove(@Req() req: AuthRequest, @Param('itemId') itemId: string) { return this.cart.remove(req.user.id, parse(id, itemId)); }
  @Post('merge') merge(@Req() req: AuthRequest, @Body() body: unknown) { return this.cart.merge(req.user.id, parse(z.object({ items: z.array(item).max(100) }).strict(), body).items); }
}
