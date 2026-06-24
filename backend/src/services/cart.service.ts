import { db } from '@src/lib/db.js';
import crypto from 'crypto';

export async function getCart(userId: string) {
    let cartRes = await db.query(`SELECT id FROM sales.cart WHERE user_id = $1`, [userId]);
    let cartId = cartRes.rows[0]?.id;
    
    if (!cartId) {
        cartId = crypto.randomUUID();
        await db.query(`INSERT INTO sales.cart (id, user_id) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING`, [cartId, userId]);
        cartRes = await db.query(`SELECT id FROM sales.cart WHERE user_id = $1`, [userId]);
        cartId = cartRes.rows[0]?.id;
    }
    
    const itemsRes = await db.query(`
        SELECT ci.*, row_to_json(p.*) as product 
        FROM sales.cart_item ci 
        JOIN inventory.product p ON ci.product_id = p.id 
        WHERE ci.cart_id = $1
        ORDER BY ci.created_at ASC
    `, [cartId]);
    
    return {
        id: cartId,
        userId,
        items: itemsRes.rows
    };
}

export async function addCartItem(userId: string, productId: string, quantity: number) {
    const cart = await getCart(userId);
    
    // Check if item exists
    const existingRes = await db.query(`SELECT quantity FROM sales.cart_item WHERE cart_id = $1 AND product_id = $2`, [cart.id, productId]);
    
    if (existingRes.rows.length > 0) {
        const newQuantity = existingRes.rows[0].quantity + quantity;
        await db.query(`UPDATE sales.cart_item SET quantity = $1 WHERE cart_id = $2 AND product_id = $3`, [newQuantity, cart.id, productId]);
    } else {
        await db.query(`INSERT INTO sales.cart_item (cart_id, product_id, quantity) VALUES ($1, $2, $3)`, [cart.id, productId, quantity]);
    }
    
    return getCart(userId);
}

export async function updateCartItemQuantity(userId: string, productId: string, quantity: number) {
    const cart = await getCart(userId);
    
    if (quantity <= 0) {
        await db.query(`DELETE FROM sales.cart_item WHERE cart_id = $1 AND product_id = $2`, [cart.id, productId]);
    } else {
        await db.query(`UPDATE sales.cart_item SET quantity = $1 WHERE cart_id = $2 AND product_id = $3`, [quantity, cart.id, productId]);
    }
    
    return getCart(userId);
}

export async function removeCartItem(userId: string, productId: string) {
    const cart = await getCart(userId);
    await db.query(`DELETE FROM sales.cart_item WHERE cart_id = $1 AND product_id = $2`, [cart.id, productId]);
    return getCart(userId);
}

export async function clearCart(userId: string) {
    const cart = await getCart(userId);
    await db.query(`DELETE FROM sales.cart_item WHERE cart_id = $1`, [cart.id]);
    return getCart(userId);
}
