import { useCallback, useEffect, useState } from 'react';
import { studentService } from '../services/api';
import { Badge } from './ui/Badge';
import { Alert } from './ui/Alert';
import { Modal } from './ui/Modal';
import { Spinner } from './ui/Spinner';
import { MarkForm } from './forms/MarkForm';

export function StudentDetail({ studentId, onClose, onEdit }) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingMark, setAddingMark] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [error, setError] = useState('');

  const loadStudent = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const res = await studentService.getById(studentId);
      setStudent(res.data);
    } catch (err) {
      setError(err?.message || 'Unable to load student details');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadStudent();
  }, [loadStudent]);

  const handleDeleteMark = async (markId) => {
    try {
      await studentService.deleteMark(studentId, markId);
      setDeleteConfirm(null);
      loadStudent();
    } catch (err) {
      setError(err?.message || 'Unable to delete mark');
    }
  };

  if (loading) return <Spinner />;
  if (!student) return <Alert type="error" msg={error || 'Student not found'} />;


  if (addingMark) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-5">
        <MarkForm
          onSave={async (form) => {
            await studentService.addMark(studentId, form);
            setAddingMark(false);
            loadStudent();
          }}
          onClose={() => setAddingMark(false)}
        />
      </div>
    );
  }

  const stat = (label, value) => (
    <div className="rounded-2xl bg-slate-50 p-4 text-center">
      <div className="text-2xl font-bold text-indigo-600">{value ?? '—'}</div>
      <div className="mt-1 text-xs text-slate-500">{label}</div>
    </div>
  );

  return (
    <div className="space-y-6">
      {error && <Alert type="error" msg={error} />}
      <div className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-[20px] font-bold text-white">
          {student.first_name[0]}{student.last_name[0]}
        </div>
        <div className="min-w-0">
          <div className="text-lg font-bold text-slate-950">
            {student.first_name} {student.last_name}
          </div>
          <div className="text-sm text-slate-500">{student.email}</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border cursor-pointer border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onEdit(student)}
            className="rounded-2xl border cursor-pointer border-indigo-500 bg-white px-4 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
          >
            Edit
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ['Gender', student.gender],
          ['Phone', student.phone || '—'],
          ['DOB', student.date_of_birth || '—'],
          ['Enrolled', student.enrollment_date],
        ].map(([label, value]) => (
          <div key={label} className="rounded-3xl bg-slate-50 p-4">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
            <div className="mt-2 text-sm font-semibold text-slate-900">{value}</div>
          </div>
        ))}
      </div>

      {student.stats?.total_subjects > 0 && (
        <div className="grid gap-3 sm:grid-cols-4">
          {stat('Subjects', student.stats.total_subjects)}
          {stat('Avg Score', `${student.stats.average_score}%`)}
          {stat('Highest', student.stats.highest_score)}
          {stat('Lowest', student.stats.lowest_score)}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-950">Marks ({student.marks?.length || 0})</h3>
        <button
          type="button"
          onClick={() => setAddingMark(true)}
          className="rounded-2xl bg-indigo-600 cursor-pointer  px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          + Add Mark
        </button>
      </div>

      {student.marks?.length === 0 ? (
        <div className="rounded-3xl bg-slate-50 p-6 text-center text-sm text-slate-500">
          No marks recorded yet
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-left text-xs uppercase tracking-[0.15em] text-slate-500">
              <tr>
                {['Subject', 'Score', 'Max', 'Date', 'Grade', ''].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {student.marks.map((mark) => (
                <tr key={mark.id} className="border-t border-slate-200 hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{mark.subject}</td>
                  <td className="px-4 py-3 text-slate-700">{mark.score}</td>
                  <td className="px-4 py-3 text-slate-500">{mark.max_score}</td>
                  <td className="px-4 py-3 text-slate-500">{mark.exam_date}</td>
                  <td className="px-4 py-3">
                    <Badge grade={mark.grade} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setDeleteConfirm(mark)}
                      className="rounded-2xl px-3 py-1 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteConfirm && (
        <Modal title="Confirm Delete" onClose={() => setDeleteConfirm(null)}>
          <div className="space-y-4">
            <p className="text-slate-700">
              Are you sure you want to delete the marks?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteMark(deleteConfirm.id)}
                className="rounded-2xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
