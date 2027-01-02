import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';

function Login({ onLogin }) {
    const { state } = useLocation();
    const [email, setEmail] = useState(state?.email || '');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function login(event) {
        event.preventDefault();
        setError('');
        setBusy(true);
        try {
            const api = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const res = await axios.post(api + '/login', { email: email.trim(), password });
            // App stores the response and redirects logged-in users to Products.
            onLogin({ user: res.data.user, token: res.data.token });
        } catch (err) {
            setError(err.response?.data?.message || 'Could not log in. Please try again.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="jj-auth">
            <form onSubmit={login}>
                <h1>Welcome back</h1>
                {state?.registered && <p role="status">Account created. Log in to continue.</p>}
                <label htmlFor="email">Email address</label>
                <input id="email" type="email" autoComplete="username" required maxLength={150}
                    value={email} onChange={e => setEmail(e.target.value)} />
                <label htmlFor="password">Password</label>
                <input id="password" type="password" autoComplete="current-password" required
                    value={password} onChange={e => setPassword(e.target.value)} />
                {error && <p role="alert">{error}</p>}
                <button className="explore-button" disabled={busy}>
                    {busy ? 'Logging in…' : 'Log in'}
                </button>
                <p>New to J&amp;J? <Link to="/signup">Create an account</Link></p>
            </form>
        </main>
    );
}

export default Login; 
