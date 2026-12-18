import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { FilesService } from '../../files/files.service';
import { AllExceptionsFilter } from './all-exceptions.filter';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let filesService: { removeFileIfExists: jest.Mock };

  beforeEach(() => {
    filesService = { removeFileIfExists: jest.fn() };
    filter = new AllExceptionsFilter(filesService as unknown as FilesService);
  });

  it('should remove uploaded file and return formatted HttpException response', () => {
    const jsonMock = jest.fn();
    const statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    const mockHost = {
      switchToHttp: () => ({
        getResponse: () => ({ status: statusMock }),
        getRequest: () => ({
          url: '/api/posts',
          file: { path: 'uploads/images/temp.png' },
        }),
      }),
    } as unknown as ArgumentsHost;

    filter.catch(
      new HttpException('Validation failed', HttpStatus.BAD_REQUEST),
      mockHost,
    );

    expect(filesService.removeFileIfExists).toHaveBeenCalledWith(
      'uploads/images/temp.png',
    );
    expect(statusMock).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Validation failed',
        path: '/api/posts',
      }),
    );
  });
});
