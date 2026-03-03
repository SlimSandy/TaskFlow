import { useState, useEffect } from 'react';
import type { TaskId, TagId } from '@/types';
import { useTaskContext } from '@/context/TaskContext';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { TagInput } from '@/components/tags/TagInput';

interface TaskFormProps {
  taskId?: TaskId;
  isOpen: boolean;
  onClose: () => void;
}

export function TaskForm({ taskId, isOpen, onClose }: TaskFormProps) {
  const { tasks, addTask, updateTask } = useTaskContext();
  const editingTask = taskId ? tasks.find((t) => t.id === taskId) : undefined;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [selectedTags, setSelectedTags] = useState<TagId[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (editingTask) {
        setTitle(editingTask.title);
        setDescription(editingTask.description);
        setDueDate(editingTask.dueDate ?? '');
        setSelectedTags([...editingTask.tags]);
      } else {
        setTitle('');
        setDescription('');
        setDueDate('');
        setSelectedTags([]);
      }
      setError('');
    }
  }, [isOpen, editingTask]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Title is required');
      return;
    }

    if (editingTask) {
      updateTask(editingTask.id, {
        title: trimmed,
        description,
        dueDate: dueDate || null,
        tags: selectedTags,
      });
    } else {
      addTask({
        title: trimmed,
        description,
        dueDate: dueDate || null,
        tags: selectedTags,
      });
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTask ? 'Edit Task' : 'New Task'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="task-title"
            className="block text-sm font-medium text-gray-700"
          >
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="What needs to be done?"
            className={`mt-1 block w-full rounded-lg border ${
              error ? 'border-red-300' : 'border-gray-300'
            } px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500`}
            autoFocus
          />
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>

        <div>
          <label
            htmlFor="task-description"
            className="block text-sm font-medium text-gray-700"
          >
            Description
          </label>
          <textarea
            id="task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add more details..."
            rows={3}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="task-due-date"
            className="block text-sm font-medium text-gray-700"
          >
            Due Date
          </label>
          <input
            id="task-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Tags
          </label>
          <div className="mt-1">
            <TagInput
              selectedTagIds={selectedTags}
              onChange={setSelectedTags}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {editingTask ? 'Save Changes' : 'Add Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
