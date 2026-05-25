import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  jsonb,
  timestamp,
  date,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  password: varchar('password', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  address: text('address'),
  googleId: varchar('google_id', { length: 255 }).unique(),
  isAdmin: boolean('is_admin').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  price: integer('price').notNull(),
  discount: integer('discount'),
  category: varchar('category', { length: 100 }).notNull(),
  description: text('description').notNull(),
  images: jsonb('images').notNull(),
  sizes: jsonb('sizes').notNull(),
  colors: jsonb('colors'),
  isNew: boolean('is_new').default(false).notNull(),
  isBestSeller: boolean('is_best_seller').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderId: varchar('order_id', { length: 50 }).unique().notNull(),
  customerName: varchar('customer_name', { length: 255 }).notNull(),
  customerEmail: varchar('customer_email', { length: 255 }).notNull(),
  customerPhone: varchar('customer_phone', { length: 50 }),
  customerAddress: text('customer_address').notNull(),
  items: jsonb('items').notNull(),
  total: integer('total').notNull(),
  status: varchar('status', { length: 50 }).default('Pending').notNull(),
  paymentMethod: varchar('payment_method', { length: 50 }),
  transactionId: varchar('transaction_id', { length: 255 }),
  paymentScreenshot: text('payment_screenshot'),
  date: date('date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
