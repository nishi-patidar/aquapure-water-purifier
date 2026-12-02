/**
 * Seed script for AquaPure Admin & Firestore
 * Run with: node scripts/seed.js
 */

const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
const path = require('path');
const fs = require('fs');

// Check for service account or use default credentials
const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || path.join(__dirname, '../serviceAccountKey.json');

let app;
if (fs.existsSync(serviceAccountPath)) {
  const serviceAccount = require(serviceAccountPath);
  app = initializeApp({ credential: cert(serviceAccount) });
} else {
  console.log('⚠️ No serviceAccountKey.json found. You can also seed via the Admin UI "Seed Sample Products" button!');
  process.exit(0);
}

const db = getFirestore(app);

async function seed() {
  console.log('🌱 Seeding sample data to Firestore...');

  // Sample dealers
  const sampleDealers = [
    {
      uid: 'dealer_1_sample',
      businessName: 'Sharma Water Solutions',
      ownerName: 'Rajesh Sharma',
      email: 'rajesh@sharmawaters.com',
      phone: '+91 98765 43210',
      gstNumber: '07AAAAA0000A1Z5',
      address: { street: '12 Industrial Area', city: 'Delhi', state: 'Delhi', pincode: '110020', country: 'India' },
      status: 'pending',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    },
    {
      uid: 'dealer_2_sample',
      businessName: 'Apex Aqua Distributors',
      ownerName: 'Vikas Gupta',
      email: 'vikas@apexaqua.com',
      phone: '+91 98111 22334',
      gstNumber: '27BBBBB1111B2Z6',
      address: { street: '45 Andheri East', city: 'Mumbai', state: 'Maharashtra', pincode: '400069', country: 'India' },
      status: 'approved',
      approvedAt: Timestamp.now(),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    }
  ];

  for (const dealer of sampleDealers) {
    await db.collection('dealers').add(dealer);
  }
  console.log('✅ Dealers seeded');

  // Sample orders
  const sampleOrders = [
    {
      orderId: 'ORD-98214',
      customerId: 'cust_sample_1',
      customerName: 'Priya Verma',
      customerEmail: 'priya.v@gmail.com',
      customerPhone: '+91 98765 11223',
      items: [
        { productId: 'p1', productName: 'Kent Grand Star RO Purifier', quantity: 1, price: 19500, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/BELE_Water_Purifier.jpg/960px-BELE_Water_Purifier.jpg' }
      ],
      totalAmount: 19500,
      status: 'pending',
      shippingAddress: { street: 'Flat 402, Green Acres', city: 'Bengaluru', state: 'Karnataka', pincode: '560100', country: 'India' },
      paymentMethod: 'Razorpay (Test)',
      paymentStatus: 'paid',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    },
    {
      orderId: 'ORD-98215',
      customerId: 'cust_sample_2',
      customerName: 'Amit Patel',
      customerEmail: 'amit.patel@gmail.com',
      customerPhone: '+91 98222 33445',
      items: [
        { productId: 'p5', productName: 'Voltas Minimagic Pure Dispenser', quantity: 2, price: 11200, image: 'https://images.unsplash.com/photo-1521999693042-4f2c9f6fceea?w=400' }
      ],
      totalAmount: 22400,
      status: 'processing',
      shippingAddress: { street: 'B-14 Sector 62', city: 'Noida', state: 'Uttar Pradesh', pincode: '201301', country: 'India' },
      paymentMethod: 'Razorpay (Test)',
      paymentStatus: 'paid',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    }
  ];

  for (const order of sampleOrders) {
    await db.collection('orders').add(order);
  }
  console.log('✅ Orders seeded');

  // Sample service requests
  const sampleService = [
    {
      customerId: 'cust_sample_1',
      customerName: 'Priya Verma',
      customerPhone: '+91 98765 11223',
      customerEmail: 'priya.v@gmail.com',
      productCategory: 'RO Purifier',
      productModel: 'Kent Grand Star',
      issue: 'Filter replacement alarm beeping continuously and water flow is slow.',
      status: 'open',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    }
  ];

  for (const req of sampleService) {
    await db.collection('serviceRequests').add(req);
  }
  console.log('✅ Service requests seeded');

  console.log('🎉 Seeding complete!');
}

seed().catch(console.error);
