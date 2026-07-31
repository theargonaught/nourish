import React from 'react';
import { useAppStore } from '../stores/appStore';

export const ApiWarningModal: React.FC = () => {
  const { hasSeenApiWarning, setHasSeenApiWarning } = useAppStore();
  const [isOpen, setIsOpen] = React.useState(!hasSeenApiWarning);

  const handleAcknowledge = () => {
    setHasSeenApiWarning(true);
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-lg max-w-md mx-4 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">⚠️ API Usage Notice</h2>
        
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-800 mb-3">
            Nutrient uses the <strong>Anthropic Claude API</strong> to read nutrition labels from photos.
          </p>
          
          <p className="text-sm text-gray-800 mb-3">
            <strong>There may be charges</strong> for this service:
          </p>
          
          <ul className="text-sm text-gray-800 space-y-2 ml-4 list-disc">
            <li>Each label scan costs approximately <strong>$0.01–$0.05</strong></li>
            <li>You receive initial free credits (typically $10)</li>
            <li>After credits are used, you'll be billed per label</li>
            <li>You can set spending limits in your Anthropic account</li>
          </ul>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-900">
            <strong>Good news:</strong> Manual ingredient entry and all other features are completely free.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleAcknowledge}
            className="flex-1 bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition"
          >
            I Understand
          </button>
          <a
            href="https://console.anthropic.com/account/usage"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-gray-200 text-gray-900 font-medium py-2 rounded-lg hover:bg-gray-300 transition text-center"
          >
            View Credits
          </a>
        </div>

        <p className="text-xs text-gray-500 mt-4 text-center">
          You can review this notice anytime in Settings.
        </p>
      </div>
    </div>
  );
};
