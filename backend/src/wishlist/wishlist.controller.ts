import { Body, Controller, Delete, Get, Param, Post, Req } from '@nestjs/common';
import { z } from 'zod';
import { Roles, type AuthRequest } from '../auth/access';
import { parse } from '../auth/contracts';
import { WishlistService } from './wishlist.service';

const id = z.string().uuid();
@Roles('CUSTOMER') @Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlist: WishlistService) {}
  @Get() get(@Req() req: AuthRequest) { return this.wishlist.get(req.user.id); }
  @Post() add(@Req() req: AuthRequest, @Body() body: unknown) { return this.wishlist.add(req.user.id, parse(z.object({ productId: id }).strict(), body).productId); }
  @Delete(':productId') remove(@Req() req: AuthRequest, @Param('productId') productId: string) { return this.wishlist.remove(req.user.id, parse(id, productId)); }
  @Post('merge') merge(@Req() req: AuthRequest, @Body() body: unknown) { return this.wishlist.merge(req.user.id, parse(z.object({ productIds: z.array(id).max(100) }).strict(), body).productIds); }
}
