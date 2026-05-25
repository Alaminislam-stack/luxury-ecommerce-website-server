import { Injectable, HttpStatus } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { orders } from '../../database/schema';
import { eq } from 'drizzle-orm';
import { CreateOrderDto } from './dto/create-order.dto';
import { CustomHttpException } from '../../common/exceptions/http.exception';

@Injectable()
export class OrdersService {
  constructor(private readonly dbService: DatabaseService) {}

  async findAll() {
    const db = this.dbService.getDb();
    return db.query.orders.findMany({
      orderBy: (orders, { desc }) => [desc(orders.createdAt)],
    });
  }

  async findOne(id: number) {
    const db = this.dbService.getDb();
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, id),
    });

    if (!order) {
      throw new CustomHttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    return order;
  }

  async create(createOrderDto: CreateOrderDto) {
    const db = this.dbService.getDb();
    const [newOrder] = await db
      .insert(orders)
      .values(createOrderDto)
      .returning();
    return newOrder;
  }

  async updateStatus(id: number, status: string) {
    const db = this.dbService.getDb();
    const [updatedOrder] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();

    if (!updatedOrder) {
      throw new CustomHttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    return updatedOrder;
  }

  async remove(id: number) {
    const db = this.dbService.getDb();
    const [deletedOrder] = await db
      .delete(orders)
      .where(eq(orders.id, id))
      .returning();

    if (!deletedOrder) {
      throw new CustomHttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    return { message: 'Order deleted successfully' };
  }
}
