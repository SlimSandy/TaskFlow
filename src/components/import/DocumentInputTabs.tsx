import { useState, useRef, type DragEvent } from 'react';
import type { DocumentInput, DocumentInputType } from '@/types/extraction';
import { SUPPORTED_EXTENSIONS, SUPPORTED_MIME_TYPES } from '@/utils/extraction';
import { Button } from '@/components/common/Button';
import clsx from 'clsx';

interface DocumentInputTabsProps {
  onSubmit: (input: DocumentInput) => void;
  isProcessing: boolean;
}

const tabs: { id: DocumentInputType; label: string; icon: string }[] = [
  { id: 'url', label: 'Google Doc URL', icon: '\uD83D\uDD17' },
  { id: 'file', label: 'Upload File', icon: '\uD83D\uDCC1' },
  { id: 'paste', label: 'Paste Text', icon: '\uD83D\uDCCB' },
];

export function DocumentInputTabs({
  onSubmit,
  isProcessing,
}: DocumentInputTabsProps) {
  const [activeTab, setActiveTab] = useState<DocumentInputType>('paste');
  const [url, setUrl] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    switch (activeTab) {
      case 'url':
        if (url.trim()) {
          onSubmit({ type: 'url', content: url.trim(), name: 'Google Doc' });
        }
        break;
      case 'file':
        if (selectedFile) {
          onSubmit({
            type: 'file',
            content: selectedFile,
            name: selectedFile.name,
          });
        }
        break;
      case 'paste':
        if (pasteText.trim()) {
          onSubmit({
            type: 'paste',
            content: pasteText.trim(),
            name: 'Pasted text',
          });
        }
        break;
    }
  };

  const isValid =
    (activeTab === 'url' && url.trim().length > 0) ||
    (activeTab === 'file' && selectedFile !== null) ||
    (activeTab === 'paste' && pasteText.trim().length > 0);

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragIn = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOut = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setSelectedFile(files[0]!);
      setActiveTab('file');
    }
  };

  return (
    <div>
      {/* Tab buttons */}
      <div className="flex border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors',
              activeTab === tab.id
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-500 hover:text-gray-700',
            )}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="mt-4">
        {/* Google Doc URL */}
        {activeTab === 'url' && (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Google Doc URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://docs.google.com/document/d/..."
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
            <p className="text-xs text-gray-400">
              The document must be shared as "Anyone with the link can view"
            </p>
          </div>
        )}

        {/* File Upload */}
        {activeTab === 'file' && (
          <div className="space-y-3">
            <div
              onDragEnter={handleDragIn}
              onDragLeave={handleDragOut}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={clsx(
                'flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 transition-colors',
                isDragging
                  ? 'border-indigo-400 bg-indigo-50'
                  : 'border-gray-300 hover:border-gray-400',
              )}
            >
              <div className="text-3xl mb-2">{'\uD83D\uDCC4'}</div>
              {selectedFile ? (
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-900">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    Drop a file here, or{' '}
                    <span className="text-indigo-600">browse</span>
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {SUPPORTED_EXTENSIONS.join(', ')}
                  </p>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept={SUPPORTED_MIME_TYPES}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setSelectedFile(file);
              }}
              className="hidden"
            />
            {selectedFile && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Clear selection
              </button>
            )}
          </div>
        )}

        {/* Paste Text */}
        {activeTab === 'paste' && (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Paste document content
            </label>
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste your meeting notes, project doc, or any text with action items..."
              rows={8}
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
            <p className="text-xs text-gray-400">
              {pasteText.length > 0
                ? `${pasteText.length.toLocaleString()} characters`
                : 'Supports any text format'}
            </p>
          </div>
        )}
      </div>

      {/* Submit button */}
      <div className="mt-5 flex justify-end">
        <Button onClick={handleSubmit} disabled={!isValid || isProcessing}>
          {isProcessing ? 'Extracting...' : 'Extract Tasks'}
        </Button>
      </div>
    </div>
  );
}
