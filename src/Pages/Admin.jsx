import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import '../admin.css';

const api = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Admin({ token }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const dialog = useRef(null);
    const [editing, setEditing] = useState(false);

    // Check the current database role before showing the management tools.
    useEffect(() => {
        let active = true;
        async function load() {
            try {
                await axios.get(api + '/admin', { headers: { Authorization: 'Bearer ' + token } });
                const res = await axios.get(api + '/products');
                if (active) setProducts(res.data);
            } catch (err) {
                if (active) setLoadError(err.response?.data?.message || 'Could not load products. Check the backend and reopen Admin.');
            } finally {
                if (active) setLoading(false);
            }
        }
        load();
        return () => { active = false; };
    }, [token]);

    const headers = { Authorization: 'Bearer ' + token };

    function openForm(product) {
        setSelected(product);
        setEditing(true);
        setError('');
        setNotice('');
        dialog.current.querySelector("form").reset();
        dialog.current.showModal();
    }

    // Both forms send the same fields. Only an existing product has an ID.
    async function save(event) {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        for (const key in data) data[key] = data[key].trim();
        if (!data.name || !data.type || !data.image) {
            return setError('Enter a name, type and image path.');
        }
        data.price = Number(data.price);
        data.stock = Number(data.stock);
        setBusy(true);
        setError('');
        try {
            if (selected) {
                const res = await axios.put(api + '/products/' + selected.id, data, { headers });
                setProducts(products.map(p => p.id === selected.id ? res.data.product : p));
            } else {
                const res = await axios.post(api + '/products', data, { headers });
                setProducts([...products, res.data.product]);
            }
            setSearch('');
            setNotice(data.name + (selected ? ' updated.' : ' added.'));
            dialog.current.close();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not save. Check your connection.');
        } finally {
            setBusy(false);
        }
    }

    async function remove(product) {
        if (!window.confirm('Delete ' + product.name + ' from the catalog?')) return;
        setBusy(true);
        setNotice('');
        setError('');
        try {
            await axios.delete(api + '/products/' + product.id, { headers });
            setProducts(products.filter(p => p.id !== product.id));
            setNotice(product.name + ' deleted.');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not delete this product.');
        } finally {
            setBusy(false);
        }
    }

    if (loading) return <main className="inventory">Loading catalog…</main>;
    if (loadError) return <main className="inventory" role="alert">{loadError}</main>;

    const total = products.reduce((sum, p) => sum + Number(p.stock), 0);
    const visible = products.filter(p =>
        [p.name, p.type, p.tag].join(' ').toLowerCase().includes(search.trim().toLowerCase())
    );

    return (
        <main className="inventory">
            <div className="inv-bar">
                <div><small>J&amp;J / Administration</small><h1>Product catalog</h1></div>
                <button className="inv-primary" disabled={busy} onClick={() => openForm(null)}>+ Add product</button>
            </div>
            <div className="inv-stats">
                <div>Products <strong>{products.length}</strong></div>
                <div>Units in stock <strong>{total}</strong></div>
                <div>Zero stock <strong>{products.filter(p => Number(p.stock) === 0).length}</strong></div>
            </div>
            <div className="inv-bar">
                <input type="search" aria-label="Search catalog" placeholder="Search by name, type or tag"
                    value={search} onChange={e => setSearch(e.target.value)} />
                <span>{visible.length} of {products.length} products</span>
            </div>
            {notice && <p role="status">{notice}</p>}
            {error && !editing && <p role="alert">{error}</p>}
            <div className="inv-table">
                <table>
                    <thead><tr><th>Product</th><th>Tag</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
                    <tbody>
                        {visible.map(p => (
                            <tr key={p.id}>
                                <td><div className="inv-product">
                                    <img src={import.meta.env.BASE_URL + p.image.replace(/^\//, '')} alt="" />
                                    <div><b>{p.name}</b><div>{p.type}</div></div>
                                </div></td>
                                <td data-label="Tag">{p.tag || '—'}</td>
                                <td data-label="Price">${Number(p.price).toFixed(2)}</td>
                                <td data-label="Stock">{p.stock}</td>
                                <td><div className="inv-actions">
                                    <button disabled={busy} onClick={() => openForm(p)}>Edit</button>
                                    <button disabled={busy} className="inv-delete" onClick={() => remove(p)}>Delete</button>
                                </div></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!visible.length && <p>{products.length ? 'No matching products.' : 'Your catalog is empty.'}</p>}
            </div>

            <dialog ref={dialog} aria-labelledby="inv-title" onCancel={e => busy && e.preventDefault()}
                onClose={() => { setError(''); setEditing(false); }}>
                <form key={selected?.id ?? 'new'} onSubmit={save}>
                    <h2 id="inv-title">{selected ? 'Edit product' : 'Add product'}</h2>
                    <label>Product name<input name="name" required maxLength={100} defaultValue={selected?.name} /></label>
                    <label>Type<input name="type" required maxLength={100} defaultValue={selected?.type} /></label>
                    <label>Tag (optional)<input name="tag" maxLength={50} defaultValue={selected?.tag} /></label>
                    <div className="inv-actions">
                        <label>Price (USD)<input name="price" type="number" min="0" max="99999999.99" step="0.01" required defaultValue={selected?.price} /></label>
                        <label>Stock<input name="stock" type="number" min="0" max="2147483647" required defaultValue={selected?.stock ?? 0} /></label>
                    </div>
                    <label>Image path<input name="image" required maxLength={255} placeholder="/Amber.jpg" defaultValue={selected?.image} /></label>
                    <label>Description (optional)<textarea name="description" rows="3" defaultValue={selected?.description} /></label>
                    {error && <p role="alert">{error}</p>}
                    <div className="inv-actions">
                        <button type="button" disabled={busy} onClick={() => dialog.current.close()}>Cancel</button>
                        <button className="inv-primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
                    </div>
                </form>
            </dialog>
        </main>
    );
}
export default Admin;
