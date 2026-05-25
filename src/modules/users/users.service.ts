import { Injectable, HttpStatus } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { users } from '../../database/schema';
import { eq } from 'drizzle-orm';
import { CustomHttpException } from '../../common/exceptions/http.exception';

@Injectable()
export class UsersService {
  constructor(private readonly dbService: DatabaseService) {}

  async findAll() {
    const db = this.dbService.getDb();
    return db.query.users.findMany({
      columns: { password: false },
    });
  }

  async findOne(id: number) {
    const db = this.dbService.getDb();
    const user = await db.query.users.findFirst({
      where: eq(users.id, id),
      columns: { password: false },
    });

    if (!user) {
      throw new CustomHttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return user;
  }

  async remove(id: number) {
    const db = this.dbService.getDb();
    const [deletedUser] = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id, email: users.email, name: users.name });

    if (!deletedUser) {
      throw new CustomHttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return { message: 'User deleted successfully', user: deletedUser };
  }
}
