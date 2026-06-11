import { useState } from 'react';
import { Alert } from '../ui/Alert';

const inputClass = 'w-full rounded-2xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200';

const getInitialForm = (initial = {}) => ({
  first_name: '',
  last_name: '',
  email: '',
  date_of_birth: '',
  gender: '',
  phone: '',
  address: '',
  enrollment_date: new Date().toISOString().slice(0, 10),
  ...initial,
});

export function StudentForm({ initial = {}, onSave, onClose }) {
  const [form, setForm] = useState(() => getInitialForm(initial));
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getFieldError = (key) => fieldErrors[key] || '';

  const validateField = (key, value) => {
    const trimmed = typeof value === 'string' ? value.trim() : value;
    switch (key) {
      case 'first_name':
        if (!trimmed) return 'First name is required';
        if (trimmed.length < 2 || trimmed.length > 100) return 'First name must be 2-100 characters';
        return '';
      case 'last_name':
        if (!trimmed) return 'Last name is required';
        if (trimmed.length < 2 || trimmed.length > 100) return 'Last name must be 2-100 characters';
        return '';
      case 'email':
        if (!trimmed) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Must be a valid email address';
        return '';
      case 'date_of_birth':
        if (!trimmed) return '';
        if (Number.isNaN(new Date(trimmed).getTime())) return 'Must be a valid date (YYYY-MM-DD)';
        if (new Date(trimmed) >= new Date()) return 'Date of birth must be in the past';
        return '';
      case 'gender':
        if (!trimmed) return '';
        if (!['Male', 'Female', 'Other'].includes(trimmed)) return 'Gender must be Male, Female, or Other';
        return '';
      case 'phone':
        if (!trimmed) return '';
        if (!/^[+\d\s\-()]{7,20}$/.test(trimmed)) return 'Must be a valid phone number';
        return '';
      case 'enrollment_date':
        if (!trimmed) return '';
        if (Number.isNaN(new Date(trimmed).getTime())) return 'Must be a valid enrollment date';
        return '';
      default:
        return '';
    }
  };

  const validateForm = () => {
    const errors = {};
    ['first_name', 'last_name', 'email', 'date_of_birth', 'gender', 'phone', 'enrollment_date'].forEach((key) => {
      const error = validateField(key, form[key]);
      if (error) errors[key] = error;
    });
    return errors;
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
      const fieldErrors = Array.isArray(err?.errors)
        ? err.errors.reduce((acc, item) => {
            if (item.field) acc[item.field] = item.message;
            return acc;
          }, {})
        : {};

      setFieldErrors(fieldErrors);
      setError(err?.message || 'Unable to save student');
    } finally {
      setLoading(false);
    }
  };

  const field = (label, key, type = 'text', opts = {}) => (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-slate-700">
        {label} {opts.required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        value={form[key]}
        onChange={setField(key)}
        placeholder={opts.placeholder || ''}
        className={`${inputClass} ${opts.error ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
      />
      {opts.error && <p className="text-sm text-red-600">{opts.error}</p>}
    </div>
  );

  return (
    <div className="space-y-4">
      {error && <Alert type="error" msg={error} />}
      <div className="grid gap-4 lg:grid-cols-2">
        {field('First Name', 'first_name', 'text', { required: true, error: getFieldError('first_name') })}
        {field('Last Name', 'last_name', 'text', { required: true, error: getFieldError('last_name') })}
        <div className="lg:col-span-2">{field('Email', 'email', 'email', { required: true, error: getFieldError('email') })}</div>
        {field('Date of Birth', 'date_of_birth', 'date', { error: getFieldError('date_of_birth') })}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">Gender</label>
          <select
            value={form.gender}
            onChange={setField('gender')}
            className={`${inputClass} ${getFieldError('gender') ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
          >
            <option value="">Select...</option>
            {['Male', 'Female', 'Other'].map((gender) => (
              <option key={gender} value={gender}>
                {gender}
              </option>
            ))}
          </select>
          {getFieldError('gender') && <p className="text-sm text-red-600">{getFieldError('gender')}</p>}
        </div>
        {field('Phone', 'phone', 'text', { error: getFieldError('phone') })}
        {field('Enrollment Date', 'enrollment_date', 'date', { error: getFieldError('enrollment_date') })}
        <div className="lg:col-span-2 space-y-2">
          <label className="block text-sm font-semibold text-slate-700">Address</label>
          <textarea
            value={form.address}
            onChange={setField('address')}
            rows={3}
            className={`${inputClass} ${getFieldError('address') ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
          />
          {getFieldError('address') && <p className="text-sm text-red-600">{getFieldError('address')}</p>}
        </div>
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
          {loading ? 'Saving…' : initial?.id ? 'Update Student' : 'Add Student'}
        </button>
      </div>
    </div>
  );
}
