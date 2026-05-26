import { LibraryScreen as IngredientLibraryScreen } from './LibraryScreen';
import React from 'react';

export const HomeScreen: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Home</h1>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Meal Cards</h2>
        <p className="text-gray-600">Coming soon</p>
      </div>
    </div>
  </div>
);

export const LogScreen: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Today's Log</h1>
    <div className="bg-white p-6 rounded-lg shadow">
      <p className="text-gray-600">Coming soon</p>
    </div>
  </div>
);

export const DashboardScreen: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>
    <div className="bg-white p-6 rounded-lg shadow">
      <p className="text-gray-600">Coming soon</p>
    </div>
  </div>
);

export const LibraryScreen: React.FC = () => <IngredientLibraryScreen />;


export const MealsScreen: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Meal Templates</h1>
    <div className="bg-white p-6 rounded-lg shadow">
      <p className="text-gray-600">Coming soon</p>
    </div>
  </div>
);

export const DataScreen: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Data Management</h1>
    <div className="bg-white p-6 rounded-lg shadow">
      <p className="text-gray-600">Coming soon</p>
    </div>
  </div>
);

export const SettingsScreen: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>
    <div className="bg-white p-6 rounded-lg shadow">
      <p className="text-gray-600">Coming soon</p>
    </div>
  </div>
);
