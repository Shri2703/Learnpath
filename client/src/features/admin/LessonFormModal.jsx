import { useEffect, useState } from 'react';
import { Modal } from '../../components/common/Modal.jsx';

const emptyResource = { title: '', url: '' };

export function LessonFormModal({ isOpen, onClose, onSubmit, initialValues, isSaving }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    videoUrl: '',
    content: '',
    duration: 0,
    isPreview: false,
    resources: [],
  });

  useEffect(() => {
    if (isOpen) {
      setForm({
        title: initialValues?.title || '',
        description: initialValues?.description || '',
        videoUrl: initialValues?.videoUrl || '',
        content: initialValues?.content || '',
        duration: initialValues?.duration || 0,
        isPreview: initialValues?.isPreview || false,
        resources: initialValues?.resources?.length ? initialValues.resources : [],
      });
    }
  }, [isOpen, initialValues]);

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function updateResource(index, key, value) {
    setForm((f) => {
      const resources = [...f.resources];
      resources[index] = { ...resources[index], [key]: value };
      return { ...f, resources };
    });
  }

  function addResource() {
    setForm((f) => ({ ...f, resources: [...f.resources, { ...emptyResource }] }));
  }

  function removeResource(index) {
    setForm((f) => ({ ...f, resources: f.resources.filter((_, i) => i !== index) }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({
      ...form,
      duration: Number(form.duration) || 0,
      resources: form.resources.filter((r) => r.title && r.url),
    });
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialValues ? 'Edit Lesson' : 'Add Lesson'} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-navy-700">Lesson title</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            className="w-full rounded-lg border border-navy-200 px-3.5 py-2.5 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-navy-700">Description</label>
          <input
            type="text"
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            className="w-full rounded-lg border border-navy-200 px-3.5 py-2.5 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-700">Video URL</label>
            <input
              type="text"
              value={form.videoUrl}
              onChange={(e) => updateField('videoUrl', e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-navy-200 px-3.5 py-2.5 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-700">Duration (minutes)</label>
            <input
              type="number"
              min="0"
              value={form.duration}
              onChange={(e) => updateField('duration', e.target.value)}
              className="w-full rounded-lg border border-navy-200 px-3.5 py-2.5 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-navy-700">Text content</label>
          <textarea
            rows={4}
            value={form.content}
            onChange={(e) => updateField('content', e.target.value)}
            className="w-full rounded-lg border border-navy-200 px-3.5 py-2.5 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-navy-700">Resources</label>
            <button type="button" onClick={addResource} className="text-xs font-semibold text-accent-600">
              + Add resource
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {form.resources.map((res, idx) => (
              // eslint-disable-next-line react/no-array-index-key
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Title"
                  value={res.title}
                  onChange={(e) => updateResource(idx, 'title', e.target.value)}
                  className="w-1/3 rounded-lg border border-navy-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="URL"
                  value={res.url}
                  onChange={(e) => updateResource(idx, 'url', e.target.value)}
                  className="flex-1 rounded-lg border border-navy-200 px-3 py-2 text-sm"
                />
                <button type="button" onClick={() => removeResource(idx)} className="text-xs text-red-500">
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-navy-700">
          <input
            type="checkbox"
            checked={form.isPreview}
            onChange={(e) => updateField('isPreview', e.target.checked)}
            className="h-4 w-4 rounded border-navy-300 text-accent-600 focus:ring-accent-500"
          />
          Allow free preview (accessible without purchase)
        </label>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full rounded-lg bg-navy-900 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-70"
        >
          {isSaving ? 'Saving...' : 'Save Lesson'}
        </button>
      </form>
    </Modal>
  );
}
