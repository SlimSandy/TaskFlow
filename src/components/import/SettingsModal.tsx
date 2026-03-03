import { useState, useEffect, useRef } from 'react';
import { useSettings } from '@/hooks';
import { testApiKey } from '@/utils/extraction';
import { STORAGE_KEYS } from '@/constants';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { getApiKey, setApiKey, clearApiKey, hasApiKey } = useSettings();
  const [keyValue, setKeyValue] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [testStatus, setTestStatus] = useState<
    'idle' | 'testing' | 'success' | 'error'
  >('idle');
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setKeyValue(getApiKey());
      setTestStatus('idle');
      setShowKey(false);
    }
  }, [isOpen, getApiKey]);

  const handleSave = () => {
    setApiKey(keyValue.trim());
    onClose();
  };

  const handleClear = () => {
    clearApiKey();
    setKeyValue('');
    setTestStatus('idle');
  };

  const handleTest = async () => {
    if (!keyValue.trim()) return;
    setTestStatus('testing');
    const ok = await testApiKey(keyValue.trim());
    setTestStatus(ok ? 'success' : 'error');
  };

  const handleExport = () => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      tasks: JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks) ?? '[]'),
      tags: JSON.parse(localStorage.getItem(STORAGE_KEYS.tags) ?? '[]'),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const date = new Date().toISOString().slice(0, 10);
    a.download = `taskflow-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatus('Backup saved!');
    setTimeout(() => setBackupStatus(null), 3000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (!data.tasks || !Array.isArray(data.tasks)) {
          setBackupStatus('Invalid backup file');
          setTimeout(() => setBackupStatus(null), 3000);
          return;
        }
        localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(data.tasks));
        if (data.tags) {
          localStorage.setItem(STORAGE_KEYS.tags, JSON.stringify(data.tags));
        }
        setBackupStatus('Restored! Reloading...');
        setTimeout(() => window.location.reload(), 1000);
      } catch {
        setBackupStatus('Failed to read backup file');
        setTimeout(() => setBackupStatus(null), 3000);
      }
    };
    reader.readAsText(file);
    // Reset the input so the same file can be selected again
    e.target.value = '';
  };

  const taskCount = (() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks) ?? '[]').length;
    } catch {
      return 0;
    }
  })();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settings" size="md">
      <div className="space-y-6">
        {/* API Key section */}
        <div>
          <h3 className="text-sm font-semibold text-gray-900">
            Anthropic API Key
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Optional. Enables AI-powered task extraction using Claude. Your key
            is stored locally in your browser only.
          </p>

          <div className="mt-3 space-y-3">
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={keyValue}
                onChange={(e) => {
                  setKeyValue(e.target.value);
                  setTestStatus('idle');
                }}
                placeholder="sk-ant-..."
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 pr-20 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-0.5 text-xs text-gray-500 hover:text-gray-700"
              >
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleTest}
                disabled={!keyValue.trim() || testStatus === 'testing'}
              >
                {testStatus === 'testing' ? 'Testing...' : 'Test Connection'}
              </Button>
              {testStatus === 'success' && (
                <span className="text-xs font-medium text-green-600">
                  Connected successfully
                </span>
              )}
              {testStatus === 'error' && (
                <span className="text-xs font-medium text-red-600">
                  Connection failed — check your key
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Status */}
        {hasApiKey() && (
          <div className="rounded-lg bg-green-50 p-3">
            <div className="flex items-center gap-2">
              <span className="text-green-600">{'\u2705'}</span>
              <span className="text-sm font-medium text-green-800">
                AI extraction enabled
              </span>
            </div>
            <p className="mt-1 text-xs text-green-600">
              Document imports will automatically use Claude for smarter task
              extraction.
            </p>
          </div>
        )}

        {/* Data Management */}
        <div className="border-t border-gray-100 pt-4">
          <h3 className="text-sm font-semibold text-gray-900">
            Data Management
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Export your tasks to a JSON file for safekeeping, or restore from a
            previous backup. Currently storing {taskCount} task
            {taskCount !== 1 ? 's' : ''}.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleExport}>
              <span className="flex items-center gap-1.5">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                  />
                </svg>
                Export Backup
              </span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <span className="flex items-center gap-1.5">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
                  />
                </svg>
                Restore Backup
              </span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            {backupStatus && (
              <span className="text-xs font-medium text-indigo-600">
                {backupStatus}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between border-t border-gray-100 pt-4">
          {hasApiKey() && (
            <Button variant="ghost" size="sm" onClick={handleClear}>
              Clear API key
            </Button>
          )}
          <div className="ml-auto flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
