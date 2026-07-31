import React from 'react';
import { Scale, LogOut } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { useAppStore } from '../../stores/appStore';
import toast from 'react-hot-toast';

export const SettingsScreen: React.FC = () => {
  const { weightUnit, setWeightUnit, user } = useAppStore();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast.success('Signed out');
    } catch {
      toast.error('Sign out failed');
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Settings</h1>

      {/* Account */}
      <Section title="Account">
        <div className="flex items-center justify-between py-3">
          <div>
            <p className="text-sm font-medium text-gray-900">Signed in as</p>
            <p className="text-sm text-gray-500 mt-0.5">{user?.email ?? '—'}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 font-medium transition px-3 py-1.5 rounded-lg hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </Section>

      {/* Units */}
      <Section title="Units">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center">
              <Scale className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Weight unit</p>
              <p className="text-xs text-gray-500">Used in logs, dashboard, and export</p>
            </div>
          </div>
          <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
            {(['lbs', 'kg'] as const).map((u) => (
              <button
                key={u}
                onClick={() => setWeightUnit(u)}
                className={`px-4 py-1.5 text-sm font-medium transition ${
                  weightUnit === u
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* About */}
      <Section title="About">
        <div className="py-3 space-y-2 text-sm text-gray-500">
          <p>
            <span className="font-medium text-gray-700">Nutrient</span> — personal nutrition
            tracking for people who need precise control over what they eat.
          </p>
          <p>Data is stored privately in your Firebase account and never shared.</p>
        </div>
      </Section>
    </div>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
    <div className="px-5 py-3 border-b border-gray-50">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{title}</h2>
    </div>
    <div className="px-5 divide-y divide-gray-50">{children}</div>
  </div>
);
