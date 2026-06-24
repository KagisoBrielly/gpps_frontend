import { z } from 'zod';
import { OrderStatus } from './enums.js';

export const createOrderSchema = z.object({
  body: z.object({
    totalAmount: z.coerce.number().min(0),
    items: z.array(z.object({
        productId: z.string().uuid("Invalid product ID"),
        price: z.coerce.number().min(0),
        quantity: z.coerce.number().int().min(1)
    })).min(1, "Order must contain at least one item")
  })
});

export const updateOrderStatusSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid order ID")
  }),
  body: z.object({
    status: z.nativeEnum(OrderStatus)
  })
});
