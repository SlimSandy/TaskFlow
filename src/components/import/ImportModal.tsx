import { useState, useCallback } from 'react';
import type {
  DocumentInput,
  ExtractedTask,
  ExtractionMethod,
} from '@/types/extraction';
import { TaskSource } from '@/types';
import { useTaskContext } from '@/context/TaskContext';
import { useSettings } from '@/hooks';
import {
  parseDocumentInput,
  fetchGoogleDocText,
  isGoogleDocUrl,
  extractTasksByPattern,
  extractTasksWithAI,
} from '@/utils/extraction';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { DocumentInputTabs } from './DocumentInputTabs';
import { ExtractedTaskList } from './ExtractedTaskList';

type Step = 'input' | 'extracting' | 'review' | 'done';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ImportModal({ isOpen, onClose }: ImportModalProps) {
  const { addTask, addTag } = useTaskContext();
  const { hasApiKey, getApiKey } = useSettings();

  const [step, setStep] = useState<Step>('input');
  const [extractedTasks, setExtractedTasks] = useState<ExtractedTask[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [method, setMethod] = useState<ExtractionMethod>('pattern');
  const [documentName, setDocumentName] = useState('');
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [importedCount, setImportedCount] = useState(0);
  const [rawText, setRawText] = useState('');

  const reset = () => {
    setStep('input');
    setExtractedTasks([]);
    setSelectedIds(new Set());
    setMethod('pattern');
    setDocumentName('');
    setError('');
    setIsProcessing(false);
    setImportedCount(0);
    setRawText('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const runExtraction = useCallback(
    async (text: string, extractionMethod: ExtractionMethod) => {
      if (extractionMethod === 'ai' && hasApiKey()) {
        return await extractTasksWithAI(text, getApiKey());
      }
      return extractTasksByPattern(text);
    },
    [hasApiKey, getApiKey],
  );

  const handleDocumentSubmit = async (input: DocumentInput) => {
    setIsProcessing(true);
    setError('');
    setDocumentName(input.name);

    try {
      // Step 1: Get text content
      let text: string;
      if (input.type === 'url') {
        if (!isGoogleDocUrl(input.content as string)) {
          throw new Error(
            'Please enter a valid Google Doc URL (docs.google.com/document/d/...)',
          );
        }
        setStep('extracting');
        text = await fetchGoogleDocText(input.content as string);
      } else {
        setStep('extracting');
        text = await parseDocumentInput(input);
      }

      if (!text.trim()) {
        throw new Error('The document appears to be empty.');
      }

      setRawText(text);

      // Step 2: Extract tasks
      const useAI = hasApiKey();
      const extractionMethod: ExtractionMethod = useAI ? 'ai' : 'pattern';
      setMethod(extractionMethod);

      const tasks = await runExtraction(text, extractionMethod);

      if (tasks.length === 0) {
        throw new Error(
          'No tasks found in the document. Try pasting text with action items like "TODO:", "- [ ]", or "Action item:".',
        );
      }

      setExtractedTasks(tasks);
      setSelectedIds(new Set(tasks.map((t) => t.id)));
      setStep('review');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred');
      setStep('input');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReExtractWithAI = async () => {
    if (!rawText || !hasApiKey()) return;
    setIsProcessing(true);
    setError('');
    try {
      const tasks = await extractTasksWithAI(rawText, getApiKey());
      if (tasks.length === 0) {
        throw new Error('AI extraction found no tasks.');
      }
      setExtractedTasks(tasks);
      setSelectedIds(new Set(tasks.map((t) => t.id)));
      setMethod('ai');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'AI extraction failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReExtractWithPattern = async () => {
    if (!rawText) return;
    const tasks = extractTasksByPattern(rawText);
    if (tasks.length === 0) {
      setError('Pattern extraction found no tasks.');
      return;
    }
    setExtractedTasks(tasks);
    setSelectedIds(new Set(tasks.map((t) => t.id)));
    setMethod('pattern');
    setError('');
  };

  const handleToggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedIds(new Set(extractedTasks.map((t) => t.id)));
  };

  const handleDeselectAll = () => {
    setSelectedIds(new Set());
  };

  const handleUpdateTitle = (id: string, title: string) => {
    setExtractedTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title } : t)),
    );
  };

  const handleImport = () => {
    let count = 0;
    for (const task of extractedTasks) {
      if (!selectedIds.has(task.id)) continue;

      // Create tags for suggested tags
      const tagIds = task.suggestedTags.map((name) => addTag(name).id);

      addTask({
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        tags: tagIds,
        source: TaskSource.Document,
        sourceMetadata: {
          sourceId: task.id,
          sourceType: TaskSource.Document,
          importedAt: new Date().toISOString(),
          rawData: { documentName, method },
        },
      });
      count++;
    }
    setImportedCount(count);
    setStep('done');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        step === 'done'
          ? 'Import Complete'
          : step === 'review'
            ? 'Review Extracted Tasks'
            : step === 'extracting'
              ? 'Extracting Tasks...'
              : 'Import from Document'
      }
      size="lg"
    >
      {/* Error banner */}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Step: Input */}
      {step === 'input' && (
        <DocumentInputTabs
          onSubmit={handleDocumentSubmit}
          isProcessing={isProcessing}
        />
      )}

      {/* Step: Extracting */}
      {step === 'extracting' && (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-indigo-600" />
          <p className="text-sm font-medium text-gray-700">
            {method === 'ai'
              ? 'AI is analyzing your document...'
              : 'Scanning for tasks...'}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Processing "{documentName}"
          </p>
        </div>
      )}

      {/* Step: Review */}
      {step === 'review' && (
        <div>
          <ExtractedTaskList
            tasks={extractedTasks}
            selectedIds={selectedIds}
            onToggle={handleToggle}
            onSelectAll={handleSelectAll}
            onDeselectAll={handleDeselectAll}
            onUpdateTitle={handleUpdateTitle}
            method={method}
          />

          {/* Re-extract toggle */}
          <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3">
            {method === 'pattern' && hasApiKey() && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReExtractWithAI}
                disabled={isProcessing}
              >
                {isProcessing ? 'Re-extracting...' : 'Re-extract with AI'}
              </Button>
            )}
            {method === 'ai' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReExtractWithPattern}
              >
                Switch to pattern extraction
              </Button>
            )}
            {!hasApiKey() && method === 'pattern' && (
              <p className="text-xs text-gray-400">
                Add an Anthropic API key in Settings for AI-powered extraction
              </p>
            )}
          </div>

          <div className="mt-4 flex justify-between">
            <Button variant="secondary" onClick={() => setStep('input')}>
              Back
            </Button>
            <Button
              onClick={handleImport}
              disabled={selectedIds.size === 0}
            >
              Import {selectedIds.size} task{selectedIds.size !== 1 ? 's' : ''}
            </Button>
          </div>
        </div>
      )}

      {/* Step: Done */}
      {step === 'done' && (
        <div className="flex flex-col items-center py-8">
          <div className="mb-4 text-5xl">{'\uD83C\uDF89'}</div>
          <p className="text-lg font-semibold text-gray-900">
            {importedCount} task{importedCount !== 1 ? 's' : ''} imported!
          </p>
          <p className="mt-1 text-sm text-gray-500">
            From "{documentName}"
          </p>
          <div className="mt-6 flex gap-3">
            <Button variant="secondary" onClick={reset}>
              Import another
            </Button>
            <Button onClick={handleClose}>Done</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
