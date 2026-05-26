import React from 'react';
import { useAppStore } from '../stores/appStore';
import { Home, Clock, BarChart3, Library, UtensilsCrossed, Database, Settings, LogOut } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import toast from 'react-hot-toast';

const navItems = [
  { id: 'home' as const, label: 'Home', icon: Home },
  { id: 'log' as const, label: 'Log', icon: Clock },
  { id: 'dashboard' as const, label: 'Dashboard', icon: BarChart3 },
  { id: 'library' as const, label: 'Library', icon: Library },
  { id: 'meals' as const, label: 'Meals', icon: UtensilsCrossed },
  { id: 'data' as const, label: 'Data', icon: Database },
  { id: 'settings' as const, label: 'Settings', icon: Settings },
];

export const NavBar: React.FC = () => {
  const { activeTab, setActiveTab } = useAppStore();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        {/* Mobile Menu Button */}
        <div className="flex md:hidden justify-between items-center h-16">
          <h1 className="text-xl font-bold text-gray-900">🥗 Nourish</h1>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center justify-between h-16">
          <h1 className="text-xl font-bold text-gray-900">🥗 Nourish</h1>
          
          <div className="flex items-center gap-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`px-3 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
                  activeTab === id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition font-medium"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden pb-4 space-y-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  setActiveTab(id);
                  setIsMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
                  activeTab === id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
            <button
              onClick={() => {
                handleSignOut();
                setIsMenuOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition font-medium flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
