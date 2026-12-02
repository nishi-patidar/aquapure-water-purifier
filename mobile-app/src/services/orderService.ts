import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  onSnapshot,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { CartItem, Address, Order, ServiceRequest } from '../types';

let localOrdersStore: any[] = [];
let localServiceStore: any[] = [];

export const orderService = {
  /**
   * Place an order into Firestore /orders collection.
   * This immediately syncs in real-time to the Vercel Admin Panel!
   */
  async placeOrder(
    user: { id: string; name: string; email: string; phone: string },
    cartItems: CartItem[],
    totalAmount: number,
    address: Address,
    paymentId: string = 'pay_test_' + Math.random().toString(36).substring(2, 9),
    paymentMethod: string = 'Razorpay (Test Mode)'
  ): Promise<string> {
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const orderId = `ORD-${randomNum}`;

    const formattedItems = cartItems.map((item) => ({
      productId: item.productId,
      productName: item.product.name,
      quantity: item.qty,
      price: item.price,
      image: item.product.imageUrl || item.product.images?.[0] || '',
    }));

    const orderData = {
      orderId,
      customerId: user.id,
      customerName: user.name || 'Valued Customer',
      customerEmail: user.email,
      customerPhone: address.phone || user.phone || '',
      items: formattedItems,
      totalAmount,
      status: 'pending',
      shippingAddress: {
        street: `${address.line1}${address.line2 ? ', ' + address.line2 : ''}`,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        country: 'India',
      },
      paymentMethod,
      paymentStatus: 'paid',
      paymentId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    localOrdersStore.unshift({ id: 'loc_' + Date.now(), ...orderData });

    if (isFirebaseConfigured) {
      try {
        const docRef = await addDoc(collection(db, 'orders'), {
          ...orderData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return docRef.id;
      } catch (err) {
        console.log('Saved to local orders (Firebase offline mode):', err);
      }
    }

    return orderId;
  },

  /**
   * Listen for user's orders in real-time
   */
  subscribeUserOrders(userId: string, callback: (orders: any[]) => void) {
    if (!isFirebaseConfigured) {
      callback(localOrdersStore);
      return () => {};
    }

    try {
      const q = query(
        collection(db, 'orders'),
        where('customerId', '==', userId),
        orderBy('createdAt', 'desc')
      );

      return onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const orders = snapshot.docs.map((docSnap) => ({
              id: docSnap.id,
              ...docSnap.data(),
            }));
            callback(orders);
          } else {
            callback(localOrdersStore);
          }
        },
        () => {
          callback(localOrdersStore);
        }
      );
    } catch {
      callback(localOrdersStore);
      return () => {};
    }
  },

  /**
   * Book a maintenance/repair service request
   */
  async bookTechnicianService(
    user: { id: string; name: string; email: string; phone: string },
    category: string,
    modelName: string,
    issueDescription: string
  ): Promise<string> {
    const serviceData = {
      id: 'srv_' + Date.now(),
      customerId: user.id,
      customerName: user.name,
      customerPhone: user.phone,
      customerEmail: user.email,
      productCategory: category,
      productModel: modelName,
      issue: issueDescription,
      status: 'open',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    localServiceStore.unshift(serviceData);

    if (isFirebaseConfigured) {
      try {
        const docRef = await addDoc(collection(db, 'serviceRequests'), {
          ...serviceData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return docRef.id;
      } catch (err) {
        console.log('Saved to local service store:', err);
      }
    }

    return serviceData.id;
  },
};
