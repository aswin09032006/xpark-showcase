import { Bell, LogOut, Settings } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth(); 

  if (!user) return null;

  return (
    <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-sm text-foreground flex items-center justify-between px-8 py-4 border-b border-border">
      <div className="flex items-center space-x-12">
        <Link to="/dashboard" className="text-2xl font-bold text-primary">
            XPARK Showcase
        </Link>
        <ul className="flex items-center space-x-8">
          <li>
            <NavLink 
              to="/dashboard" 
              className={({ isActive }) => 
                `text-sm font-medium transition-colors duration-300 ${
                  isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`
              }
            >
              Dashboard
            </NavLink>
          </li>
        </ul>
      </div>

      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-5">
          <div className="relative">
            <Bell size={24} className="text-muted-foreground" />
            <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-background"></span>
          </div>
          <Settings size={22} className="text-muted-foreground hover:text-foreground cursor-pointer transition" />
          
          <div className="flex items-center gap-2 cursor-pointer" onClick={logout}>
            <span className="text-sm font-medium">{user.username || user.email}</span>
            <LogOut size={20} className="text-muted-foreground hover:text-destructive transition" />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
