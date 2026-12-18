import { HttpException, HttpStatus } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { diskStorage } from 'multer';
import { v1 as uuidv1 } from 'uuid';

const MIME_TYPE_MAP: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpeg',
  'image/jpg': 'jpg',
};

export const multerImageOptions: MulterOptions = {
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, 'uploads/images');
    },
    filename: (_req, file, cb) => {
      const ext = MIME_TYPE_MAP[file.mimetype];
      cb(null, `${uuidv1()}.${ext}`);
    },
  }),
  fileFilter: (_req, file, cb) => {
    const isValid = !!MIME_TYPE_MAP[file.mimetype];
    if (!isValid) {
      return cb(
        new HttpException('Invalid mime type!', HttpStatus.BAD_REQUEST),
        false,
      );
    }
    cb(null, true);
  },
};
