import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [confirmed, setConfirmed] = useState(false);

  const handleLogout = () => { logoutUser(); navigate('/login'); };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Profile</h1>

      <div className="bg-slate-900 border border-slate-800 rounded-xl sm:rounded-2xl p-5 sm:p-8 mb-4 sm:mb-6">
        <div className="flex items-center gap-4 sm:gap-5 mb-6 sm:mb-8">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-sky-600 flex items-center justify-center text-xl sm:text-2xl font-bold text-white flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-white truncate">{user?.name}</h2>
            <p className="text-slate-400 text-sm truncate">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="bg-slate-800 rounded-xl p-4">
            <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Member since</p>
            <p className="text-white font-semibold text-sm sm:text-base">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString('en-US', { month:'long', year:'numeric' })
                : 'Today'}
            </p>
          </div>
          <div className="bg-slate-800 rounded-xl p-4">
            <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Account</p>
            <p className="text-green-400 font-semibold text-sm sm:text-base">✅ Active</p>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-red-900 rounded-xl sm:rounded-2xl p-4 sm:p-6">
        <h3 className="text-white font-semibold mb-2 text-sm sm:text-base">Logout</h3>
        <p className="text-slate-500 text-xs sm:text-sm mb-4">You will be returned to the login screen.</p>
        {!confirmed ? (
          <button onClick={() => setConfirmed(true)}
            className="bg-red-900 hover:bg-red-800 text-red-300 px-5 sm:px-6 py-2 rounded-xl text-sm font-semibold transition-all">
            Logout
          </button>
        ) : (
          <div className="flex gap-3 flex-wrap">
            <button onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-5 sm:px-6 py-2 rounded-xl text-sm font-semibold transition-all">
              Yes, logout
            </button>
            <button onClick={() => setConfirmed(false)}
              className="text-slate-400 hover:text-white px-5 sm:px-6 py-2 rounded-xl text-sm transition-all">
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}