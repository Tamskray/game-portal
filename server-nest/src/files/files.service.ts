import { Injectable } from '@nestjs/common';
import * as fs from 'fs';

@Injectable()
export class FilesService {
  /**
   * Normalizes OS-specific file paths to POSIX forward-slash format.
   */
  normalizePath(filePath?: string | null): string | undefined {
    return filePath ? filePath.replace(/\\/g, '/') : undefined;
  }

  /**
   * Safely deletes a file from disk if a path is provided.
   */
  removeFileIfExists(filePath?: string | null): void {
    if (!filePath) return;

    fs.unlink(filePath, (err) => {
      if (err && err.code !== 'ENOENT') {
        console.error('Failed to delete file:', err);
      }
    });
  }
}
