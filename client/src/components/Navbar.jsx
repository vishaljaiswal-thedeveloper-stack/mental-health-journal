import { Link, useNavigate } from 'react-router-dom';
import { Home, BookOpen, BarChart3, Target, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logoutUser(); navigate('/login'); };

  return (
    <nav className="bg-slate-900 text-white p-4 shadow-md sticky top-0 z-50 border-b border-slate-800">
      <div className="max-w-5xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold flex items-center gap-2">🌱 Mental Health Journal</Link>
        {user && (
          <div className="flex items-center gap-2">
            <Link to="/"          className="flex items-center gap-1 hover:text-sky-400 text-sm px-3 py-2 rounded-lg hover:bg-slate-800 transition-all"><Home size={15}/> Home</Link>
            <Link to="/journal"   className="flex items-center gap-1 hover:text-sky-400 text-sm px-3 py-2 rounded-lg hover:bg-slate-800 transition-all"><BookOpen size={15}/> Journal</Link>
            <Link to="/analytics" className="flex items-center gap-1 hover:text-sky-400 text-sm px-3 py-2 rounded-lg hover:bg-slate-800 transition-all"><BarChart3 size={15}/> Analytics</Link>
            <Link to="/goals"     className="flex items-center gap-1 hover:text-sky-400 text-sm px-3 py-2 rounded-lg hover:bg-slate-800 transition-all"><Target size={15}/> Goals</Link>
            <Link to="/profile"   className="flex items-center gap-1 hover:text-sky-400 text-sm px-3 py-2 rounded-lg hover:bg-slate-800 transition-all"><User size={15}/> {user.name}</Link>
            <button onClick={handleLogout} className="flex items-center gap-1 text-red-400 hover:text-red-300 text-sm px-3 py-2 rounded-lg hover:bg-slate-800 transition-all"><LogOut size={15}/></button>
          </div>
        )}
      </div>
    </nav>
  );
}