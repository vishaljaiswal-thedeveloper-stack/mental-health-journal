import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, BookOpen, BarChart3, Target, User, LogOut, Menu, X, ClipboardList, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logoutUser(); navigate('/login'); setMenuOpen(false); };

  const navLinks = [
  { to:'/',           label:'Home',       icon:<Home size={16}/>       },
  { to:'/journal',    label:'Journal',    icon:<BookOpen size={16}/>   },
  { to:'/analytics',  label:'Analytics',  icon:<BarChart3 size={16}/>  },
  { to:'/goals',      label:'Goals',      icon:<Target size={16}/>     },
  { to:'/assessment', label:'Assessment', icon:<ClipboardList size={16}/> },
  { to:'/rewards',    label:'Rewards',    icon:<Trophy size={16}/>     },
  { to:'/profile',    label: user?.name?.split(' ')[0] || 'Profile', icon:<User size={16}/> },
];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-slate-900 text-white shadow-md sticky top-0 z-50 border-b border-slate-800">
      <div className="max-w-5xl mx-auto px-4 h-14 flex justify-between items-center">

        {/* Logo */}
       <Link to="/" className="text-lg font-bold flex items-center gap-2 flex-shrink-0">
       🌱   <span className="text-sm sm:text-lg">Mental Health Journal</span>
        </Link>

        {/* Desktop Nav */}
        {user && (
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive(link.to)
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}>
                {link.icon} {link.label}
              </Link>
            ))}
            <button onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-slate-800 transition-all ml-1">
              <LogOut size={16}/> Logout
            </button>
          </div>
        )}

        {/* Mobile Hamburger */}
        {user && (
          <button onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
            {menuOpen ? <X size={22}/> : <Menu size={22}/>}
          </button>
        )}
      </div>

      {/* Mobile Dropdown Menu */}
      {user && menuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-900 px-4 py-3 flex flex-col gap-1">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive(link.to)
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}>
              {link.icon} {link.label}
            </Link>
          ))}
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-slate-800 transition-all mt-1">
            <LogOut size={16}/> Logout
          </button>
        </div>
      )}
    </nav>
  );
}