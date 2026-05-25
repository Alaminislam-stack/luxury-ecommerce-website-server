import 'dotenv/config';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';
import * as bcrypt from 'bcryptjs';

const seed = async () => {
  console.log('🌱 Starting database seeding...');

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db: NodePgDatabase<typeof schema> = drizzle(pool, { schema });

  try {
    console.log('🗑️  Clearing existing data...');
    await db.delete(schema.orders);
    await db.delete(schema.products);
    await db.delete(schema.users);

    console.log('👤 Creating test user...');
    const hashedPassword = await bcrypt.hash('password123', 10);
    const [testUser] = await db
      .insert(schema.users)
      .values({
        name: 'Test User',
        email: 'test@example.com',
        password: hashedPassword,
        phone: '+880 1711-223344',
        address: 'House 123, Road 45, Dhaka',
        isAdmin: true,
      })
      .returning();
    console.log('✅ Test user created:', testUser.email);

    console.log('📦 Creating initial products...');
    const initialProducts = [
      {
        name: 'Sultanate Silk Panjabi - Midnight Gold',
        price: 15500,
        description: 'A masterpiece of craftsmanship, this Panjabi is crafted from premium midnight silk with intricate gold embroidery on the collar and cuffs.',
        category: 'Premium Silk',
        images: [
          '/src/assets/images/premium_panjabi_hero_model_v2_1779190928591.png',
          '/src/assets/images/instagram_luxury_detail_1_1779191763450.png'
        ],
        sizes: ['38', '40', '42', '44'],
        colors: [
          { name: 'Midnight Black', hex: '#000000' },
          { name: 'Royal Gold', hex: '#C8A96B' }
        ],
        isNew: true,
        isBestSeller: true,
        discount: 10,
      },
      {
        name: 'Royal Heritage Panjabi - Crimson Maroon',
        price: 12800,
        description: 'Embrace the legacy with our heritage collection. Features hand-knotted buttons and a classic fit.',
        category: 'Eid Collection',
        images: [
          '/src/assets/images/crimson_maroon_panjabi_1779191169542.png'
        ],
        sizes: ['40', '42', '44'],
        colors: [
          { name: 'Crimson Maroon', hex: '#800000' }
        ],
        isNew: false,
        isBestSeller: true,
      },
      {
        name: 'Imperial Cotton Panjabi - Pristine White',
        price: 8500,
        description: 'Superfine Egyptian cotton Panjabi, perfect for summer elegance and prayer.',
        category: 'Essential',
        images: [
          '/src/assets/images/pristine_white_panjabi_1779191187101.png'
        ],
        sizes: ['38', '40', '42', '44', '46'],
        colors: [
          { name: 'Pristine White', hex: '#FFFFFF' }
        ],
        isNew: true,
      },
      {
        name: 'Linen Luxe Panjabi - Sand Beige',
        price: 9800,
        description: 'Premium linen blend providing ultimate comfort without compromising on style.',
        category: 'New Arrival',
        images: [
          '/src/assets/images/sand_beige_linen_panjabi_1779191203588.png'
        ],
        sizes: ['40', '42', '44'],
        colors: [
          { name: 'Sand Beige', hex: '#C2B280' }
        ],
        isNew: true,
      },
      {
        name: 'Regal Embroidery Panjabi - Emerald Green',
        price: 14200,
        description: 'Deep emerald base with subtle floral embroidery, inspired by Mughal gardens.',
        category: 'Premium Silk',
        images: [
          '/src/assets/images/emerald_green_panjabi_1779191220675.png'
        ],
        sizes: ['38', '40', '42', '44'],
        colors: [
          { name: 'Emerald', hex: '#00402E' }
        ],
        isBestSeller: true,
      },
    ];

    const createdProducts = await db
      .insert(schema.products)
      .values(initialProducts)
      .returning();
    console.log('✅ Products created:', createdProducts.length);

    console.log('🛒 Creating initial orders...');
    const initialOrders = [
      {
        orderId: 'SHV-2026-101',
        customerName: 'Asif Chowdhury',
        customerEmail: 'asif.chy@gmail.com',
        customerPhone: '+880 1711-223344',
        customerAddress: 'House 42, Road 11, Banani, Dhaka',
        items: [
          {
            id: String(createdProducts[0].id),
            name: createdProducts[0].name,
            price: createdProducts[0].discount 
              ? Math.round(createdProducts[0].price * (1 - createdProducts[0].discount / 100))
              : createdProducts[0].price,
            quantity: 1,
            image: (createdProducts[0].images as string[])[0]
          }
        ],
        total: createdProducts[0].discount 
          ? Math.round(createdProducts[0].price * (1 - createdProducts[0].discount / 100))
          : createdProducts[0].price,
        status: 'Delivered' as const,
        paymentMethod: 'bKash',
        transactionId: 'BK1234567890',
        date: '2026-05-15',
      },
      {
        orderId: 'SHV-2026-102',
        customerName: 'Sajid Al-Hasan',
        customerEmail: 'sajid.h@yahoo.com',
        customerPhone: '+880 1819-876543',
        customerAddress: 'Apartment 4B, Lalmatia, Dhanmondi, Dhaka',
        items: [
          {
            id: String(createdProducts[1].id),
            name: createdProducts[1].name,
            price: createdProducts[1].price,
            quantity: 1,
            image: (createdProducts[1].images as string[])[0]
          },
          {
            id: String(createdProducts[2].id),
            name: createdProducts[2].name,
            price: createdProducts[2].price,
            quantity: 2,
            image: (createdProducts[2].images as string[])[0]
          }
        ],
        total: createdProducts[1].price + (createdProducts[2].price * 2),
        status: 'Delivered' as const,
        paymentMethod: 'Nagad',
        transactionId: 'NG0987654321',
        date: '2026-05-16',
      },
      {
        orderId: 'SHV-2026-103',
        customerName: 'Farhana Rahman',
        customerEmail: 'farhana.r@outlook.com',
        customerPhone: '+880 1912-345678',
        customerAddress: 'Plot 18, Sector 4, Uttara, Dhaka',
        items: [
          {
            id: String(createdProducts[3].id),
            name: createdProducts[3].name,
            price: createdProducts[3].price,
            quantity: 1,
            image: (createdProducts[3].images as string[])[0]
          }
        ],
        total: createdProducts[3].price,
        status: 'Shipped' as const,
        paymentMethod: 'Cash on Delivery',
        date: '2026-05-18',
      },
    ];

    const createdOrders = await db
      .insert(schema.orders)
      .values(initialOrders)
      .returning();
    console.log('✅ Orders created:', createdOrders.length);

    console.log('🎉 Seeding complete!');
    console.log('Test user credentials:');
    console.log('  Email:', testUser.email);
    console.log('  Password: password123');

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    await pool.end();
    process.exit(1);
  }
};

seed();
