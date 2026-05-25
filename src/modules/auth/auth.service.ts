import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '@/database/database.service';
import { users } from '@/database/schema';
import { eq } from 'drizzle-orm';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { CustomHttpException } from '@/common/exceptions/http.exception';
import { HttpStatus } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async getMe(userId: number) {
    const db = this.dbService.getDb();
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });
    if (!user) throw new UnauthorizedException('User not found');
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      isAdmin: user.isAdmin,
    };
  }

  async register(registerDto: RegisterDto) {
    const db = this.dbService.getDb();
    
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, registerDto.email),
    });

    if (existingUser) {
      throw new CustomHttpException('User already exists', HttpStatus.CONFLICT);
    }

    let hashedPassword: string | undefined;
    if (registerDto.password) {
      hashedPassword = await bcrypt.hash(registerDto.password, 10);
    }

    const [newUser] = await db
      .insert(users)
      .values({
        name: registerDto.name,
        email: registerDto.email,
        password: hashedPassword,
        phone: registerDto.phone,
        address: registerDto.address,
        googleId: registerDto.googleId,
      })
      .returning();

    const payload = { email: newUser.email, sub: newUser.id, isAdmin: newUser.isAdmin };
    const token = this.jwtService.sign(payload);

    return {
      accessToken: token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        address: newUser.address,
        isAdmin: newUser.isAdmin,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const db = this.dbService.getDb();

    let user = await db.query.users.findFirst({
      where: eq(users.email, loginDto.email),
    });

    if (loginDto.googleId) {
      if (!user) {
        throw new CustomHttpException('User not found', HttpStatus.NOT_FOUND);
      }
    } else {
      if (!user || !user.password) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const isPasswordValid = await bcrypt.compare(
        loginDto.password!,
        user.password,
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }
    }

    const payload = { email: user.email, sub: user.id, isAdmin: user.isAdmin };
    const token = this.jwtService.sign(payload);

    return {
      accessToken: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        isAdmin: user.isAdmin,
      },
    };
  }
}
