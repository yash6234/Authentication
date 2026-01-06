import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Authentication } from '../entities/authentication.entity';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Authentication)
    private readonly authRepository: Repository<Authentication>,
    private readonly jwtService: JwtService,
  ) {}

  findAll(): Promise<Authentication[]> {
    return this.authRepository.find();
  }

  async create(
    email: string,
    passwordSolid: string,
    userId?: string,
  ): Promise<Authentication> {
    const passwordHash = await bcrypt.hash(passwordSolid, 10);
    const record = this.authRepository.create({
      email,
      passwordSolid: passwordHash,
      userId,
    });
    const saved = await this.authRepository.save(record);
    return saved;
  }

  async login(
    email: string,
    password: string,
  ): Promise<{ accessToken: string; user: Authentication }> {
    const record = await this.authRepository.findOne({ where: { email } });
    if (!record) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const ok = await bcrypt.compare(password, record.passwordSolid);
    if (!ok) {
      throw new UnauthorizedException('Invalid credentials');
    }
    record.lastLoginAt = new Date();
    await this.authRepository.save(record);

    const payload = {
      sub: record.authId,
      email: record.email,
      userId: record.userId,
    };
    const expiresIn = Number(process.env.JWT_EXPIRES_IN || 3600);
    const accessToken = await this.jwtService.signAsync(payload, { expiresIn });
    return { accessToken, user: record };
  }
}

