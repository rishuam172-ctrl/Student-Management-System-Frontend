import { useState } from 'react';
import { Alert } from '../ui/Alert';

const inputClass = 'w-full rounded-2xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200';

export function MarkForm({ onSave, onClose }) {
  const [form, setForm] = useState({
    subject: '',
    score: '',
    max_score: '100',
    exam_date: new Date().toISOString().slice(0, 10),
    remarks: '',
  });
  
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getFieldError = (key) => fieldErrors[key] || '';

  const validateField = (key, value) => {
    const trimmed = typeof value === 'string' ? value.trim() : value;
    if (key === 'subject') {
      if (!trimmed) return 'Subject is required';
      if (trimmed.length < 2 || trimmed.length > 150) return 'Subject must be 2-150 characters';
      return '';
    }
    if (key === 'score') {
      if (value === '') return 'Score is required';
      const score = Number(value);
      if (Number.isNaN(score) || score < 0 || score > 100) return 'Score must be between 0 and 100';
      return '';
    }
    if (key === 'max_score') {
      if (value === '') return '';
      const maxScore = Number(value);
      if (Number.isNaN(maxScore) || maxScore < 1) return 'Max score must be at least 1';
      return '';
    }
    if (key === 'exam_date') {
      if (!trimmed) return 'Exam date is required';
      const examDate = new Date(trimmed);
      if (Number.isNaN(examDate.getTime())) return 'Must be a valid date (YYYY-MM-DD)';
      if (examDate > new Date()) return 'Exam date cannot be in the future';
      return '';
    }
    return '';
  };

  const setField = (key) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      const error = validateField(key, value);
      if (error) next[key] = error;
      else delete next[key];
      return next;
    });
  };

  const validateForm = () => {
    const errors = {};
    const score = Number(form.score);
    const maxScore = Number(form.max_score);
    const examDate = new Date(form.exam_date);
    const today = new Date();

    if (!form.subject.trim()) {
      errors.subject = 'Subject is required';
    } else if (form.subject.trim().length < 2 || form.subject.trim().length > 150) {
      errors.subject = 'Subject must be 2-150 characters';
    }

    if (form.score === '') {
      errors.score = 'Score is required';
    } else if (Number.isNaN(score) || score < 0 || score > 100) {
      errors.score = 'Score must be between 0 and 100';
    }

    if (form.max_score !== '' && (Number.isNaN(maxScore) || maxScore < 1)) {
      errors.max_score = 'Max score must be at least 1';
    }

    if (!form.exam_date) {
      errors.exam_date = 'Exam date is required';
    } else if (Number.isNaN(examDate.getTime())) {
      errors.exam_date = 'Must be a valid date (YYYY-MM-DD)';
    } else if (examDate > today) {
      errors.exam_date = 'Exam date cannot be in the future';
    }

    return errors;
  };

  const handleSubmit = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Please fix validation errors');
      return;
    }

    setLoading(true);
    setError('');
    setFieldErrors({});

    try {
      await onSave(form);
    } catch (err) {
      const serverFieldErrors = Array.isArray(err?.errors)
        ? err.errors.reduce((acc, item) => {
            if (item.field) acc[item.field] = item.message;
            return acc;
          }, {})
        : {};

      setFieldErrors(serverFieldErrors);
      setError(err?.message || 'Unable to save mark');
    } finally {
      setLoading(false);
    }
  };

  const renderField = (label, key, type = 'text') => (
    <div className="space-y-2" key={key}>
      <label className="block text-sm font-semibold text-slate-700">{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={setField(key)}
        className={`${inputClass} ${getFieldError(key) ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
      />
      {getFieldError(key) && <p className="text-sm text-red-600">{getFieldError(key)}</p>}
    </div>
  );

  return (
    <div className="space-y-4">
      {error && <Alert type="error" msg={error} />}
      {[
        ['Subject', 'subject', 'text'],
        ['Score', 'score', 'number'],
        ['Max Score', 'max_score', 'number'],
        ['Exam Date', 'exam_date', 'date'],
      ].map(([label, key, type]) => renderField(label, key, type))}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-slate-700">Remarks</label>
        <textarea
          value={form.remarks}
          onChange={setField('remarks')}
          rows={3}
          className="w-full rounded-2xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
        />
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center cursor-pointer justify-center rounded-2xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="inline-flex items-center cursor-pointer justify-center rounded-2xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
        >
          {loading ? 'Saving…' : 'Add Mark'}
        </button>
      </div>
    </div>
  );
}
