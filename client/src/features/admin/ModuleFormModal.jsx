import { useEffect, useState } from 'react';
import { Modal } from '../../components/common/Modal.jsx';

export function ModuleFormModal({ isOpen, onClose, onSubmit, initialValues, isSaving }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle(initialValues?.title || '');
      setDescription(initialValues?.description || '');
    }
  }, [isOpen, initialValues]);

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({ title, description });
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialValues ? 'Edit Module' : 'Add Module'} maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-navy-700">Module title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-navy-200 px-3.5 py-2.5 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
            placeholder="e.g. Getting Started"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-navy-700">Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-navy-200 px-3.5 py-2.5 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
          />
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="w-full rounded-lg bg-navy-900 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-70"
        >
          {isSaving ? 'Saving...' : 'Save Module'}
        </button>
      </form>
    </Modal>
  );
}
