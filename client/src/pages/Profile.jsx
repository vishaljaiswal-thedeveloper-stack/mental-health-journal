import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [confirmed, setConfirmed] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Profile</h1>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-6">
        <div className="flex items-center gap-5 mb-8">
          <div className="w-16 h-16 rounded-full bg-sky-600 flex items-center justify-center text-2xl font-bold text-white">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-slate-400">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-800 rounded-xl p-4">
            <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Member since</p>
            <p className="text-white font-semibold">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString('en-US', { month:'long', year:'numeric' })
                : 'Today'}
            </p>
          </div>
          <div className="bg-slate-800 rounded-xl p-4">
            <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Account</p>
            <p className="text-green-400 font-semibold">✅ Active</p>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-red-900 rounded-2xl p-6">
        <h3 className="text-white font-semibold mb-2">Logout</h3>
        <p className="text-slate-500 text-sm mb-4">You will be returned to the login screen.</p>
        {!confirmed ? (
          <button onClick={() => setConfirmed(true)} className="bg-red-900 hover:bg-red-800 text-red-300 px-6 py-2 rounded-xl text-sm font-semibold transition-all">
            Logout
          </button>
        ) : (
          <div className="flex gap-3">
            <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-xl text-sm font-semibold transition-all">
              Yes, logout
            </button>
            <button onClick={() => setConfirmed(false)} className="text-slate-400 hover:text-white px-6 py-2 rounded-xl text-sm transition-all">
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}