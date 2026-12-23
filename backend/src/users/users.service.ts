import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import type { User } from '../../generated/prisma/client';
export const safeUser = (user: User) => ({
  id: user.id,
  email: user.emailOriginal ?? user.email,
  name: user.name,
  role: user.role,
  emailVerifiedAt: user.emailVerifiedAt,
  avatarUrl: user.avatarUrl,
  phone: user.phone ?? null,
  gender: user.gender ?? null,
  dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString().slice(0, 10) : null,
  createdAt: user.createdAt.toISOString(),
});
export type SafeUser = ReturnType<typeof safeUser>;
@Injectable()
export class UsersService {
  constructor(private readonly db: PrismaService) {}
  byEmail(email: string) { return this.db.user.findUnique({ where: { email } }); }
}
