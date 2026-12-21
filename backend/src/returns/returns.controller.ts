import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles, type AuthRequest } from '../auth/access';
import { parse } from '../auth/contracts';
import {
  adminReturnsQuerySchema,
  createReturnSchema,
  updateReturnStatusSchema,
  uuidSchema,
} from './returns.dto';
import { ReturnsService } from './returns.service';

@Roles('CUSTOMER')
@Controller('orders/:orderId/returns')
export class CustomerOrderReturnsController {
  constructor(private readonly returns: ReturnsService) {}

  @Get()
  list(@Req() req: AuthRequest, @Param('orderId') orderId: string) {
    return this.returns.getOrderReturns(req.user.id, parse(uuidSchema, orderId));
  }

  @Post()
  create(@Req() req: AuthRequest, @Param('orderId') orderId: string, @Body() body: unknown) {
    return this.returns.createReturn(
      req.user.id,
      parse(uuidSchema, orderId),
      parse(createReturnSchema, body),
    );
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('image', { limits: { files: 1, fileSize: 5 * 1024 * 1024 } }))
  uploadProof(
    @Req() req: AuthRequest,
    @Param('orderId') orderId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Choose an image file to upload.');
    return this.returns.uploadProofPhoto(req.user.id, parse(uuidSchema, orderId), file);
  }
}

@Roles('CUSTOMER')
@Controller('returns')
export class CustomerReturnsController {
  constructor(private readonly returns: ReturnsService) {}

  @Post(':id/cancel')
  cancel(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.returns.cancelReturn(req.user.id, parse(uuidSchema, id));
  }
}

@Roles('ADMIN')
@Controller('admin/returns')
export class AdminReturnsController {
  constructor(private readonly returns: ReturnsService) {}

  @Get()
  list(@Query() query: unknown) {
    return this.returns.adminList(parse(adminReturnsQuerySchema, query));
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.returns.adminDetail(parse(uuidSchema, id));
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: unknown) {
    return this.returns.adminUpdateStatus(
      parse(uuidSchema, id),
      parse(updateReturnStatusSchema, body),
    );
  }
}
