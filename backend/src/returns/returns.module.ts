import { Module } from '@nestjs/common';
import { CategoryImageService } from '../categories/category-image.service';
import { PrismaService } from '../prisma.service';
import { ReturnMailService } from './return-mail.service';
import {
  AdminReturnsController,
  CustomerOrderReturnsController,
  CustomerReturnsController,
} from './returns.controller';
import { ReturnsService } from './returns.service';

@Module({
  controllers: [
    CustomerOrderReturnsController,
    CustomerReturnsController,
    AdminReturnsController,
  ],
  providers: [PrismaService, CategoryImageService, ReturnMailService, ReturnsService],
  exports: [ReturnsService],
})
export class ReturnsModule {}
