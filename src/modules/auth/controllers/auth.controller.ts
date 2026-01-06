import { Body, Controller, Get, Post } from '@nestjs/common';
import { AuthService } from '../services/auth.service';

class CreateAuthDto {
  email!: string;
  passwordSolid!: string;
  userId?: string;
}

class LoginDto {
  email!: string;
  password!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get()
  findAll() {
    return this.authService.findAll();
  }

  @Post()
  create(@Body() dto: CreateAuthDto) {
    return this.authService.create(dto.email, dto.passwordSolid, dto.userId);
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    const { accessToken, user } = await this.authService.login(
      dto.email,
      dto.password,
    );
    return {
      success: true,
      message: 'Authentication successful.',
      data: {
        user: {
          name: null,
          email: user.email,
          phoneNumber: (user as any).phone ?? null,
        },
        token: accessToken,
      },
    };
  }
}
