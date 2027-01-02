import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();

    async function signup(event) {
        event.preventDefault();
        if (!name.trim()) return setError('Please enter your name.');
        setError('');
        setBusy(true);
        try {
            const api = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            await axios.post(api + '/signup', { name: name.trim(), email: email.trim(), password });
            // The API creates the account. The customer still needs to log in.
            navigate('/login', { replace: true, state: { registered: true, email: email.trim() } });
        } catch (err) {
            setError(err.response?.data?.message || 'Could not create your account. Please try again.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="jj-auth">
            <form onSubmit={signup}>
                <h1>Create your account</h1>
                <label htmlFor="name">Full name</label>
                <input id="name" autoComplete="name" required maxLength={100}
                    value={name} onChange={e => setName(e.target.value)} />
                <label htmlFor="email">Email address</label>
                <input id="email" type="email" autoComplete="email" required maxLength={150}
                    value={email} onChange={e => setEmail(e.target.value)} />
                <label htmlFor="password">Password</label>
                <input id="password" type="password" autoComplete="new-password" required
                    minLength={8} aria-describedby="length"
                    value={password} onChange={e => setPassword(e.target.value)} />
                <small id="length">Use at least 8 characters.</small>
                {error && <p role="alert">{error}</p>}
                <button className="explore-button" disabled={busy}>
                    {busy ? 'Creating account…' : 'Sign up'}
                </button>
                <p>Already have an account? <Link to="/login">Log in</Link></p>
            </form>
        </main>
    );
}

export default Signup;
