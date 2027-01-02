import express from 'express';
import db from './db.js';
import { verifyToken } from './middleware.js';

const orders = express.Router();

// POST /orders uses the signed-in customer's ID, never an ID supplied by the form.
orders.post('/', verifyToken, async (req, res) => {
    const items = req.body?.items;
    if (!Array.isArray(items) || items.length === 0 ||
        items.some(p => !Number.isInteger(p?.id) || p.id < 1 || p.id > 2147483647 ||
            !Number.isInteger(p.quantity) || p.quantity < 1 || p.quantity > 2147483647) ||
        new Set(items.map(p => p.id)).size !== items.length) {
        return res.status(400).json({ message: 'Please check the products and quantities.' });
    }

    let client;
    try {
        // Use one pool connection so the order and inventory changes succeed together.
        client = await db.connect();
        await client.query('BEGIN');
        const customer = await client.query('SELECT id FROM users WHERE id = $1', [req.user.id]);
        if (!customer.rows.length) {
            await client.query('ROLLBACK');
            return res.status(401).json({ message: 'Please sign in again.' });
        }

        // Lock rows in a consistent order while checking availability.
        const result = await client.query(
            'SELECT id, name, price, stock FROM products WHERE id = ANY($1::int[]) ORDER BY id FOR UPDATE',
            [items.map(p => p.id)]
        );
        let cents = 0;
        for (const item of items) {
            const product = result.rows.find(p => p.id === item.id);
            if (!product || product.stock < item.quantity || String(product.price) !== String(item.price)) {
                await client.query('ROLLBACK');
                const name = product ? product.name : 'A product';
                return res.status(409).json({ message: name + ' changed or is unavailable. Remove it and check Products again.' });
            }
            // Only the database price is used in the total.
            cents += Math.round(Number(product.price) * 100) * item.quantity;
        }
        if (cents > 9999999999) {
            await client.query('ROLLBACK');
            return res.status(400).json({ message: 'Order total is too large.' });
        }

        const saved = await client.query(
            'INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING id, total, status',
            [req.user.id, (cents / 100).toFixed(2)]
        );
        const order = saved.rows[0];
        for (const item of items) {
            const product = result.rows.find(p => p.id === item.id);
            await client.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
                [order.id, product.id, item.quantity, product.price]
            );
            await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2',
                [item.quantity, product.id]);
        }
        await client.query('COMMIT');
        res.status(201).json(order);
    } catch (err) {
        if (client) await client.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ message: 'Could not save the order.' });
    } finally {
        if (client) client.release();
    }
});

export default orders;
