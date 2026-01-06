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
import { ProjectDetail } from './entities/project-detail.entity';
import { ValidationService } from '../../common/services/validation.service';

/**
 * ProjectsController handles CRUD operations for project portfolio management.
 * Manages project details, technologies, images, and metadata.
 */
@Controller('projects')
export class ProjectsController {
  constructor(
    @InjectRepository(ProjectDetail)
    private readonly projectRepository: Repository<ProjectDetail>,
    private readonly validationService: ValidationService,
  ) {}

  /**
   * Map request body to ProjectDetail entity for creation.
   * Handles multiple field name variations and array normalization.
   */
  private mapCreateRequestToProject(
    body: Record<string, any>,
  ): Partial<ProjectDetail> {
    return {
      projectTitle: this.validationService.extractRequiredText(body, [
        'project_title',
        'projectTitle',
        'title',
      ]),
      client: this.validationService.normalizeNullableText(body.client),
      category: this.validationService.normalizeNullableText(body.category),
      description: this.validationService.normalizeNullableText(
        body.description,
      ),
      technologies: this.validationService.normalizeArray(body.technologies),
      images: this.validationService.normalizeArray(body.images),
      projectType: this.validationService.normalizeNullableText(
        body.project_type ?? body.projectType,
      ),
      industryApplication: this.validationService.normalizeNullableText(
        body.industry_application ?? body.industryApplication,
      ),
      teamOrAuthor: this.validationService.normalizeNullableText(
        body.team_or_author ?? body.teamOrAuthor,
      ),
      duration: this.validationService.normalizeNullableText(body.duration),
      projectYear: this.parseProjectYear(body),
      downloadLinks: this.validationService.normalizeArray(
        body.download_links ?? body.downloadLinks,
      ),
      tags: this.validationService.normalizeArray(body.tags),
    };
  }

  /**
   * Parse and validate project year from various input formats.
   */
  private parseProjectYear(body: Record<string, any>): number | null {
    const year = body.project_year ?? body.projectYear;
    if (typeof year === 'number') return year;
    if (year) {
      const parsed = Number(year);
      return !isNaN(parsed) ? parsed : null;
    }
    return null;
  }

  /**
   * Map request body to partial ProjectDetail entity for updates.
   * Only includes fields that were explicitly provided.
   */
  private mapUpdateRequestToProject(
    body: Record<string, any>,
  ): Partial<ProjectDetail> {
    const updates: Partial<ProjectDetail> = {};

    if (
      this.validationService.hasAnyKey(body, [
        'project_title',
        'projectTitle',
        'title',
      ])
    ) {
      updates.projectTitle = this.validationService.extractRequiredText(body, [
        'project_title',
        'projectTitle',
        'title',
      ]);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'client')) {
      updates.client = this.validationService.normalizeNullableText(
        body.client,
      );
    }

    if (Object.prototype.hasOwnProperty.call(body, 'category')) {
      updates.category = this.validationService.normalizeNullableText(
        body.category,
      );
    }

    if (Object.prototype.hasOwnProperty.call(body, 'description')) {
      updates.description = this.validationService.normalizeNullableText(
        body.description,
      );
    }

    if (Object.prototype.hasOwnProperty.call(body, 'technologies')) {
      updates.technologies = this.validationService.normalizeArray(
        body.technologies,
      );
    }

    if (Object.prototype.hasOwnProperty.call(body, 'images')) {
      updates.images = this.validationService.normalizeArray(body.images);
    }

    if (
      this.validationService.hasAnyKey(body, ['project_type', 'projectType'])
    ) {
      updates.projectType = this.validationService.normalizeNullableText(
        body.project_type ?? body.projectType,
      );
    }

    if (
      this.validationService.hasAnyKey(body, [
        'industry_application',
        'industryApplication',
      ])
    ) {
      updates.industryApplication =
        this.validationService.normalizeNullableText(
          body.industry_application ?? body.industryApplication,
        );
    }

    if (
      this.validationService.hasAnyKey(body, ['team_or_author', 'teamOrAuthor'])
    ) {
      updates.teamOrAuthor = this.validationService.normalizeNullableText(
        body.team_or_author ?? body.teamOrAuthor,
      );
    }

    if (Object.prototype.hasOwnProperty.call(body, 'duration')) {
      updates.duration = this.validationService.normalizeNullableText(
        body.duration,
      );
    }

    if (
      this.validationService.hasAnyKey(body, ['project_year', 'projectYear'])
    ) {
      updates.projectYear = this.parseProjectYear(body);
    }

    if (
      this.validationService.hasAnyKey(body, [
        'download_links',
        'downloadLinks',
      ])
    ) {
      updates.downloadLinks = this.validationService.normalizeArray(
        body.download_links ?? body.downloadLinks,
      );
    }

    if (Object.prototype.hasOwnProperty.call(body, 'tags')) {
      updates.tags = this.validationService.normalizeArray(body.tags);
    }

    return updates;
  }

  /**
   * Retrieve all projects.
   * Returns projects sorted by most recently created first.
   */
  @Get()
  async listAllProjects() {
    const projects = await this.projectRepository.find({
      order: { createdAt: 'DESC' },
    } as any);
    return { ok: true, data: projects };
  }

  /**
   * Retrieve a single project by ID.
   * @param id - The project ID to retrieve
   */
  @Get(':id')
  async getProjectById(@Param('id') id: string) {
    const projectId = Number(id);
    if (!projectId || isNaN(projectId)) {
      return { ok: false, error: 'Invalid project ID' };
    }

    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    } as any);

    return project
      ? { ok: true, data: project }
      : { ok: false, error: 'Project not found' };
  }

  /**
   * Create a new project.
   * Validates that projectTitle is provided.
   */
  @Post()
  async createProject(@Body() body: Record<string, any>) {
    const mapped = this.mapCreateRequestToProject(body);

    if (!mapped.projectTitle || String(mapped.projectTitle).trim() === '') {
      return { ok: false, error: 'project_title is required' };
    }

    const project = this.projectRepository.create(mapped);
    const savedProject = await this.projectRepository.save(project);

    return { ok: true, data: savedProject };
  }

  /**
   * Update an existing project.
   * Validates that required fields cannot be set to empty values.
   */
  @Put(':id')
  async updateProject(
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    const projectId = Number(id);
    if (!projectId || isNaN(projectId)) {
      return { ok: false, error: 'Invalid project ID' };
    }

    const existingProject = await this.projectRepository.findOne({
      where: { id: projectId },
    } as any);

    if (!existingProject) {
      return { ok: false, error: 'Project not found' };
    }

    const mapped = this.mapUpdateRequestToProject(body);

    // Validate that projectTitle is not being set to empty
    if (
      this.validationService.hasAnyKey(body, [
        'project_title',
        'projectTitle',
        'title',
      ])
    ) {
      if (!mapped.projectTitle || String(mapped.projectTitle).trim() === '') {
        return { ok: false, error: 'project_title cannot be empty' };
      }
    }

    Object.assign(existingProject, mapped);
    const savedProject = await this.projectRepository.save(existingProject);

    return { ok: true, data: savedProject };
  }

  /**
   * Delete a project by ID.
   */
  @Delete(':id')
  async deleteProject(@Param('id') id: string) {
    const projectId = Number(id);
    if (!projectId || isNaN(projectId)) {
      return { ok: false, error: 'Invalid project ID', deleted: 0 };
    }

    const existingProject = await this.projectRepository.findOne({
      where: { id: projectId },
    } as any);

    if (!existingProject) {
      return { ok: false, error: 'Project not found', deleted: 0 };
    }

    const result = await this.projectRepository.delete({
      id: projectId,
    } as any);
    const deletedCount = Number(result.affected || 0);

    return {
      ok: deletedCount > 0,
      deleted: deletedCount,
    };
  }
}
