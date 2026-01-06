import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Authentication } from '../auth/entities/authentication.entity';
import * as bcrypt from 'bcrypt';

/**
 * UsersService handles user management including:
 * - User CRUD operations
 * - User profile updates
 * - User creation with authentication record setup
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Authentication)
    private readonly authRepository: Repository<Authentication>,
  ) {}

  /**
   * Retrieve all users.
   */
  findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  /**
   * Retrieve a single user by ID.
   * @param userId - The user ID to retrieve
   */
  findOne(userId: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { userId } as any });
  }

  /**
   * Extract and normalize user data from request body.
   * Supports multiple field name variations.
   */
  private parseRequestBody(body: Record<string, any>) {
    // Extract name from multiple sources
    const firstName = String(body?.firstName || body?.first_name || '').trim();
    const lastName = String(body?.lastName || body?.last_name || '').trim();
    const displayName =
      body?.name ||
      body?.displayName ||
      body?.fullName ||
      body?.full_name ||
      (firstName || lastName ? `${firstName} ${lastName}` : '');
    const name = String(displayName).trim();

    // Normalize email
    const email = String(body?.email || '')
      .trim()
      .toLowerCase();

    // Extract and normalize phone number
    const mobileRaw = String(
      body?.mobile ||
        body?.mobile_no ||
        body?.mobileNo ||
        body?.mobileNumbers ||
        body?.mobile_numbers ||
        body?.phone ||
        body?.phoneNo ||
        body?.phone_no ||
        body?.phoneNumber ||
        '',
    ).trim();
    const mobile = mobileRaw.replace(/\D+/g, ''); // Remove non-digits

    // Extract password
    const tempPassword = String(
      body?.tempPassword ||
        body?.temp_password ||
        body?.temp_pass ||
        body?.pass ||
        body?.password ||
        '',
    ).trim();

    return { name, email, mobile, tempPassword };
  }

  /**
   * Add a new user with email, name, phone, and temporary password.
   * Creates or updates both User and Authentication records.
   * @param body - Request body with user information
   * @returns Object with user details and authentication ID
   * @throws BadRequestException if required fields are missing
   */
  async add(body: Record<string, any>) {
    const { name, email, mobile, tempPassword } = this.parseRequestBody(body);

    // Validate required fields
    if (!name || !email || !mobile || !tempPassword) {
      throw new BadRequestException(
        'Missing required fields: name, email, mobile, tempPassword',
      );
    }

    // Create or update User record
    let user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      // Create new user
      user = this.userRepository.create({
        displayName: name,
        email,
        isActive: true,
      });
      user = await this.userRepository.save(user);
    } else {
      // Update existing user if needed
      let needsUpdate = false;

      if (user.displayName !== name) {
        user.displayName = name;
        needsUpdate = true;
      }

      if (!user.isActive) {
        user.isActive = true;
        needsUpdate = true;
      }

      if (needsUpdate) {
        user = await this.userRepository.save(user);
      }
    }

    // Create or update Authentication record
    let authRecord: any = await this.authRepository.findOne({
      where: { email },
    });

    const passwordHash = await bcrypt.hash(tempPassword, 10);

    if (!authRecord) {
      // Create new authentication record
      authRecord = this.authRepository.create({
        email,
        userId: user.userId,
        phone: mobile,
        passwordSolid: passwordHash,
        isActive: true,
      } as any);
    } else {
      // Update existing authentication record
      authRecord.phone = mobile;
      authRecord.userId = authRecord.userId || user.userId;
      authRecord.passwordSolid = passwordHash;
      authRecord.isActive = true;
    }

    const savedAuth = await this.authRepository.save(authRecord);

    return {
      ok: true,
      user: {
        id: Number((savedAuth as Authentication).authId || 0),
        name,
        email,
        mobile,
        tempPassword,
      },
    };
  }

  /**
   * Update user profile information.
   * Supports multiple field name variations for flexibility.
   * @param userId - The user ID to update
   * @param body - Request body with updated fields
   * @returns Updated User record
   * @throws NotFoundException if user doesn't exist
   */
  async update(userId: string, body: Record<string, any>): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { userId },
    } as any);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Extract display name from multiple possible field names
    const displayName =
      body?.displayName ??
      body?.name ??
      ([body?.firstName, body?.lastName]
        .filter((s: any) => !!s)
        .join(' ')
        .trim() ||
        undefined);

    if (displayName) {
      user.displayName = displayName;
    }

    // Update email if provided
    if (body?.email) {
      user.email = String(body.email).trim().toLowerCase();
    }

    // Update active status if provided
    if (typeof body?.isActive === 'boolean') {
      user.isActive = body.isActive;
    }

    // Update display image if provided
    if (Object.prototype.hasOwnProperty.call(body, 'displayImage')) {
      user.displayImage = body.displayImage;
    }

    return this.userRepository.save(user);
  }

  /**
   * Delete a user by ID.
   * @param userId - The user ID to delete
   * @returns Object containing number of deleted records
   */
  async remove(userId: string): Promise<{ deleted: number }> {
    const result = await this.userRepository.delete({ userId } as any);
    return { deleted: result.affected ?? 0 };
  }
}
