import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Cart({ cart, setCart, token }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [order, setOrder] = useState(null);

    // Count cents first to avoid adding rounded decimal amounts.
    function lineTotal(p) {
        return Math.round(Number(p.price) * 100) * p.quantity;
    }
    const total = cart.reduce((sum, p) => sum + lineTotal(p), 0);

    function changeQuantity(id, amount) {
        setCart(cart.map(p => p.id === id ? { ...p, quantity: p.quantity + amount } : p));
        setError('');
    }

    function remove(id) {
        setCart(cart.filter(p => p.id !== id));
        setError('');
    }

    async function checkout() {
        setBusy(true);
        setError('');
        try {
            const api = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const items = cart.map(p => ({ id: p.id, quantity: p.quantity, price: p.price }));
            const res = await axios.post(api + '/orders', { items }, {
                headers: { Authorization: 'Bearer ' + token }
            });
            setOrder(res.data);
            setCart([]);
        } catch (err) {
            console.log("Error message:", err.message);
            console.log("Status:", err.response?.status);
            console.log("Response:", err.response?.data);

            setError(err.response?.data?.message || err.message);

        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="jj-basket">
            <Link to="/products">← Continue shopping</Link>
            <h1>Your cart</h1>
            {order ? (
                <section role="status">
                    <h2>Thank you for your order!</h2>
                    <p>Order #{order.id} · ${order.total} USD · {order.status}</p>
                </section>
            ) : cart.length === 0 ? (
                <section>Your cart is empty. <Link to="/products">Explore the collection</Link></section>
            ) : (
                <div className="jj-columns">
                    <section aria-label="Cart items">
                        {cart.map(p => (
                            <article key={p.id}>
                                <img src={import.meta.env.BASE_URL + p.image.replace(/^\//, '')} alt="" />
                                <div>
                                    <h2>{p.name}</h2>
                                    <small>${p.price} each</small>
                                    <div className="jj-stepper">
                                        <button aria-label={'Decrease ' + p.name} disabled={busy || p.quantity <= 1}
                                            onClick={() => changeQuantity(p.id, -1)}>−</button>
                                        <span>{p.quantity}</span>
                                        <button aria-label={'Increase ' + p.name} disabled={busy || p.quantity >= p.stock}
                                            onClick={() => changeQuantity(p.id, 1)}>+</button>
                                    </div>
                                </div>
                                <div className="jj-line">
                                    <b>${(lineTotal(p) / 100).toFixed(2)}</b>
                                    <button disabled={busy} onClick={() => remove(p.id)}>Remove</button>
                                </div>
                            </article>
                        ))}
                    </section>
                    <aside>
                        <h2>Order summary</h2>
                        <p aria-live="polite">Total <strong>${(total / 100).toFixed(2)} USD</strong></p>
                        <small>Orders are submitted for review. No payment is taken here.</small>
                        {error && <p role="alert">{error}</p>}
                        {token ? <button className="jj-buy" disabled={busy} onClick={checkout}>
                            {busy ? 'Placing order…' : 'Place order'}
                        </button> : <Link className="jj-buy" to="/login">Log in to order</Link>}
                    </aside>
                </div>
            )}
        </main>
    );
}

export default Cart;
