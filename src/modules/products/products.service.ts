import { Injectable, HttpStatus } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { products } from '../../database/schema';
import { eq } from 'drizzle-orm';
import { CreateProductDto } from './dto/create-product.dto';
import { CustomHttpException } from '../../common/exceptions/http.exception';

@Injectable()
export class ProductsService {
  constructor(private readonly dbService: DatabaseService) {}

  async findAll() {
    const db = this.dbService.getDb();
    return db.query.products.findMany();
  }

  async findOne(id: number) {
    const db = this.dbService.getDb();
    const product = await db.query.products.findFirst({
      where: eq(products.id, id),
    });

    if (!product) {
      throw new CustomHttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    return product;
  }

  async create(createProductDto: CreateProductDto) {
    const db = this.dbService.getDb();
    const [newProduct] = await db
      .insert(products)
      .values(createProductDto)
      .returning();
    return newProduct;
  }

  async update(id: number, updateProductDto: Partial<CreateProductDto>) {
    const db = this.dbService.getDb();
    const [updatedProduct] = await db
      .update(products)
      .set({ ...updateProductDto, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();

    if (!updatedProduct) {
      throw new CustomHttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    return updatedProduct;
  }

  async remove(id: number) {
    const db = this.dbService.getDb();
    const [deletedProduct] = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();

    if (!deletedProduct) {
      throw new CustomHttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    return { message: 'Product deleted successfully' };
  }
}
