import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login, register } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [name,       setName]       = useState('');
  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [error,      setError]      = useState('');
  const [loading,    setLoading]    = useState(false);
  const { loginUser } = useAuth();
  const navigate      = useNavigate();

  const handleSubmit = async () => {
    setError(''); setLoading(true);
    try {
      const res = isRegister
        ? await register({ name, email, password })
        : await login({ email, password });
      loginUser(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-10">
          <p className="text-5xl mb-3">🌱</p>
          <h1 className="text-3xl font-bold text-white">Mental Health Journal</h1>
          <p className="text-slate-500 mt-2">Your private mental health space</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <h2 className="text-xl font-bold text-white mb-6">
            {isRegister ? 'Create an account' : 'Welcome back'}
          </h2>

          {error && (
            <div className="bg-red-950 border border-red-700 rounded-xl p-3 mb-4">
              <p className="text-red-400 text-sm">⚠️ {error}</p>
            </div>
          )}

          {isRegister && (
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your name"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white mb-3 outline-none focus:border-slate-600 transition-colors"
            />
          )}

          <input
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email address"
            type="email"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white mb-3 outline-none focus:border-slate-600 transition-colors"
          />

          <input
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password (min 6 characters)"
            type="password"
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white mb-6 outline-none focus:border-slate-600 transition-colors"
          />

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white py-3 rounded-xl font-semibold transition-all mb-4"
          >
            {loading ? 'Please wait...' : isRegister ? 'Create Account →' : 'Login →'}
          </button>

          <p className="text-center text-slate-500 text-sm">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}
            {' '}
            <button
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
              className="text-sky-400 hover:text-sky-300 font-semibold"
            >
              {isRegister ? 'Login' : 'Register'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}