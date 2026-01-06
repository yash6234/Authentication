import { Controller, Get, Query } from '@nestjs/common';

/**
 * FilesController provides file listing functionality.
 * Currently returns demo/placeholder file data for compatibility.
 */
@Controller('files')
export class FilesController {
  /**
   * List files with optional filtering by login identifier.
   * Returns demo file objects for frontend integration.
   *
   * @param login - Optional login identifier for filtering (currently unused)
   */
  @Get()
  listFiles(@Query('login') login?: string) {
    void login; // Placeholder - not used in current implementation

    // Demo/placeholder data for frontend integration
    const demoFiles = [
      { name: 'Book', opened: 'Mar 28', owner: 'yash patel' },
      { name: 'unit 8', opened: 'Dec 25, 2023', owner: 'yash patel' },
      { name: 'result 4th year', opened: 'Dec 1, 2023', owner: 'yash patel' },
      {
        name: 'HEALTH ASSESSMENT FINAL',
        opened: 'Oct 9, 2023',
        owner: 'yash patel',
      },
      {
        name: 'DE report Music project 1',
        opened: 'Sep 28, 2023',
        owner: 'yash patel',
      },
      { name: 'Document', opened: 'Sep 28, 2023', owner: 'yash patel' },
    ];

    return { files: demoFiles };
  }
}
