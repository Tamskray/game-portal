import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const user = configService.get<string>('DB_USER');
        const password = configService.get<string>('DB_PASSWORD');
        const dbName = configService.get<string>('DB_NAME');
        return {
          uri: `mongodb://${user}:${password}@ac-ynbaesr-shard-00-00.juvc9ln.mongodb.net:27017,ac-ynbaesr-shard-00-01.juvc9ln.mongodb.net:27017,ac-ynbaesr-shard-00-02.juvc9ln.mongodb.net:27017/${dbName}?ssl=true&replicaSet=atlas-lrpmbw-shard-0&authSource=admin`,
        };
      },
    }),
  ],
})
export class DatabaseModule {}
