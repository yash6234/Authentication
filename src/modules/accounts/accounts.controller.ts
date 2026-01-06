import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account } from './entities/account.entity';
import { ValidationService } from '../../common/services/validation.service';

/**
 * AccountsController handles CRUD operations for account management.
 * Manages client accounts and their associated information.
 */
@Controller('accounts')
export class AccountsController {
  constructor(
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    private readonly validationService: ValidationService,
  ) {}

  /**
   * Map request body to Account entity for creation.
   * Supports multiple field name variations for flexibility.
   */
  private mapCreateRequestToAccount(
    body: Record<string, any>,
  ): Partial<Account> {
    return {
      clientName: this.validationService.extractRequiredText(body, [
        'client_name',
        'clientName',
        'client',
      ]),
      accountName: this.validationService.extractRequiredText(body, [
        'account_name',
        'accountName',
        'account',
      ]),
      gstNumber: this.validationService.extractOptionalText(body, [
        'gst_number',
        'gstNumber',
        'gst',
      ]),
      contactEmail: this.validationService.extractOptionalEmail(body, [
        'contact_email',
        'contactEmail',
        'email',
      ]),
      contactPhone: this.validationService.extractOptionalText(body, [
        'contact_phone',
        'contactPhone',
        'phone',
      ]),
    };
  }

  /**
   * Map request body to partial Account entity for updates.
   * Only includes fields that were explicitly provided in the request.
   */
  private mapUpdateRequestToAccount(
    body: Record<string, any>,
  ): Partial<Account> {
    const updates: Partial<Account> = {};

    const clientName = this.validationService.extractRequiredText(body, [
      'client_name',
      'clientName',
      'client',
    ]);
    if (clientName !== undefined) {
      updates.clientName = clientName;
    }

    const accountName = this.validationService.extractRequiredText(body, [
      'account_name',
      'accountName',
      'account',
    ]);
    if (accountName !== undefined) {
      updates.accountName = accountName;
    }

    const gstNumber = this.validationService.extractOptionalText(body, [
      'gst_number',
      'gstNumber',
      'gst',
    ]);
    if (gstNumber !== undefined) {
      updates.gstNumber = gstNumber;
    }

    const contactEmail = this.validationService.extractOptionalEmail(body, [
      'contact_email',
      'contactEmail',
      'email',
    ]);
    if (contactEmail !== undefined) {
      updates.contactEmail = contactEmail;
    }

    const contactPhone = this.validationService.extractOptionalText(body, [
      'contact_phone',
      'contactPhone',
      'phone',
    ]);
    if (contactPhone !== undefined) {
      updates.contactPhone = contactPhone;
    }

    return updates;
  }

  /**
   * Retrieve all accounts.
   * Returns accounts sorted by most recently created first.
   */
  @Get()
  async listAllAccounts() {
    const accounts = await this.accountRepository.find({
      order: { createdAt: 'DESC' },
    } as any);
    return { ok: true, data: accounts };
  }

  /**
   * Retrieve a single account by ID.
   * @param id - The account ID to retrieve
   */
  @Get(':id')
  async getAccountById(@Param('id') id: string) {
    const accountId = this.validationService.normalizeText(id);
    if (!accountId) {
      return { ok: false, error: 'Invalid account ID' };
    }

    const account = await this.accountRepository.findOne({
      where: { accountId },
    } as any);

    return account
      ? { ok: true, data: account }
      : { ok: false, error: 'Account not found' };
  }

  /**
   * Create a new account.
   * Validates that required fields (clientName, accountName) are provided.
   */
  @Post()
  async createAccount(@Body() body: Record<string, any>) {
    const mapped = this.mapCreateRequestToAccount(body);

    if (!mapped.clientName) {
      return { ok: false, error: 'client_name is required' };
    }
    if (!mapped.accountName) {
      return { ok: false, error: 'account_name is required' };
    }

    const account = this.accountRepository.create(mapped);
    const savedAccount = await this.accountRepository.save(account);

    return { ok: true, data: savedAccount };
  }

  /**
   * Update an existing account.
   * Validates that required fields cannot be set to empty values.
   */
  @Put(':id')
  async updateAccount(
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    const accountId = this.validationService.normalizeText(id);
    if (!accountId) {
      return { ok: false, error: 'Invalid account ID' };
    }

    const existingAccount = await this.accountRepository.findOne({
      where: { accountId },
    } as any);

    if (!existingAccount) {
      return { ok: false, error: 'Account not found' };
    }

    const mapped = this.mapUpdateRequestToAccount(body);

    // Validate that required fields are not being set to empty
    if (
      this.validationService.hasAnyKey(body, [
        'client_name',
        'clientName',
        'client',
      ]) &&
      mapped.clientName === undefined
    ) {
      return { ok: false, error: 'client_name cannot be empty' };
    }

    if (
      this.validationService.hasAnyKey(body, [
        'account_name',
        'accountName',
        'account',
      ]) &&
      mapped.accountName === undefined
    ) {
      return { ok: false, error: 'account_name cannot be empty' };
    }

    Object.assign(existingAccount, mapped);
    const savedAccount = await this.accountRepository.save(existingAccount);

    return { ok: true, data: savedAccount };
  }

  /**
   * Delete an account by ID.
   */
  @Delete(':id')
  async deleteAccount(@Param('id') id: string) {
    const accountId = this.validationService.normalizeText(id);
    if (!accountId) {
      return { ok: false, error: 'Invalid account ID', deleted: 0 };
    }

    const existingAccount = await this.accountRepository.findOne({
      where: { accountId },
    } as any);

    if (!existingAccount) {
      return { ok: false, error: 'Account not found', deleted: 0 };
    }

    const result = await this.accountRepository.delete({ accountId } as any);
    const deletedCount = Number(result.affected || 0);

    return {
      ok: deletedCount > 0,
      deleted: deletedCount,
    };
  }
}
