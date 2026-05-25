import { Menu, LogOut, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';

export default function Navbar({ onMenuClick }) {
  const { email, role, logout } = useAuth();

  const handleLogout = () => {
    Swal.fire({
      title: 'Logout?',
      text: 'Are you sure you want to sign out?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0B132B',
      cancelButtonColor: '#D4A373',
      confirmButtonText: 'Yes, logout',
    }).then((result) => {
      if (result.isConfirmed) logout();
    });
  };

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b"
      style={{ borderColor: '#EAE2D6', boxShadow: '0 1px 8px rgba(11,19,43,0.06)' }}>
      <button onClick={onMenuClick} className="lg:hidden p-2 rounded-xl hover:bg-gray-100" style={{ color: '#0B132B' }}>
        <Menu size={22} />
      </button>

      <div className="hidden lg:block">
        <h2 className="font-semibold text-sm" style={{ color: '#0B132B' }}>
          Welcome back, <span style={{ color: '#D4A373' }}>{email}</span>
        </h2>
      </div>

      <div className="flex items-center gap-3 ml-auto">
        <button className="relative p-2 rounded-xl hover:bg-gray-100" style={{ color: '#6B7280' }}>
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: '#D4A373' }} />
        </button>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl" style={{ background: '#F8F5F0' }}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
            {email?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold" style={{ color: '#111827' }}>{email}</p>
            <p className="text-xs" style={{ color: '#D4A373' }}>{role}</p>
          </div>
        </div>

        <button onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-80"
          style={{ background: '#0B132B', color: 'white' }}>
          <LogOut size={16} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
