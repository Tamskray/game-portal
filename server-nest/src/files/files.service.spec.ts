import { FilesService } from './files.service';

describe('FilesService', () => {
  let service: FilesService;

  beforeEach(() => {
    service = new FilesService();
  });

  it('should normalize Windows backslashes to forward slashes', () => {
    expect(service.normalizePath('uploads\\images\\test.png')).toBe(
      'uploads/images/test.png',
    );
  });

  it('should return undefined when filePath is empty', () => {
    expect(service.normalizePath(undefined)).toBeUndefined();
    expect(service.normalizePath(null)).toBeUndefined();
  });
});
