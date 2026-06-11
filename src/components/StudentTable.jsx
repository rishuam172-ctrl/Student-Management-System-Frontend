import { useState } from 'react';
import { Spinner } from './ui/Spinner';
import { Modal } from './ui/Modal';
import { FcManager } from 'react-icons/fc';
import { GrFormPrevious } from "react-icons/gr";
import { GrFormNext } from "react-icons/gr";

const buttonBase = 'rounded-2xl px-3 py-2 text-sm font-semibold transition';

export function StudentTable({
  loading,
  students,
  page,
  limit,
  pagination,
  search,
  searchInput,
  setSearchInput,
  onSearch,
  onClearSearch,
  onView,
  onEdit,
  onDelete,
  onPageChange,
}) {
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleDeleteClick = (studentId, studentName) => {
    setDeleteConfirm({ studentId, studentName });
  };

  const confirmDelete = () => {
    if (deleteConfirm) {
      onDelete(deleteConfirm.studentId, deleteConfirm.studentName);
      setDeleteConfirm(null);
    }
  };

  const totalPages = pagination?.total_pages ?? 0;
  const startPage = Math.max(1, Math.min(page - 2, Math.max(totalPages - 4, 1)));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, index) => startPage + index);


 
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <form onSubmit={onSearch} className="flex flex-wrap items-center gap-3">
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by name or email…"
            className="flex-1 min-w-[220px] rounded-2xl border-2 border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
          />
          <button
            type="submit"
            className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 cursor-pointer"
          >
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={onClearSearch}
              className="rounded-2xl border cursor-pointer border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <Spinner />
        ) : students.length === 0 ? (
          <div className="space-y-3 p-10 text-center text-slate-500">
            <div className="inline-flex items-center justify-center gap-2 text-lg font-semibold text-slate-900">
              <FcManager className="text-4xl" />
              <span>No students found</span>
            </div>
            {search && <div className="text-sm">Try a different search</div>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100 text-left text-xs uppercase tracking-[0.15em] text-slate-500">
                <tr>
                  {['#', 'Student', 'Email', 'Gender', 'Enrolled', 'Status', 'Actions'].map((heading) => (
                    <th key={heading} className="px-4 py-3 font-semibold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={student.id} className="border-t border-slate-200 hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-500">{(page - 1) * limit + index + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-extrabold text-indigo-700">
                          {student.first_name[0]}{student.last_name[0]}
                        </div>
                        <div>
                          <div className="font-medium text-slate-950">{student.first_name} {student.last_name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{student.email}</td>
                    <td className="px-4 py-3 text-slate-500">{student.gender || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{student.enrollment_date}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${student.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}
                      >
                        {student.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onView(student)}
                          className={`${buttonBase} cursor-pointer rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(student)}
                          className={`${buttonBase} cursor-pointer rounded-2xl border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(student.id, `${student.first_name} ${student.last_name}`)}
                          className={`${buttonBase} cursor-pointer rounded-2xl border border-red-200 bg-white text-red-600 hover:bg-red-50`}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.total_pages > 1 && (
          <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-slate-500">
              Showing {(page - 1) * limit + 1}-{Math.min(page * limit, pagination.total_records)} of {pagination.total_records} students
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => onPageChange(1)}
                className={`${buttonBase} rounded-2xl border cursor-pointer border-slate-300 bg-white text-slate-700 ${page === 1 ? 'cursor-not-allowed opacity-50' : 'hover:bg-slate-50'}`}
              >
            <GrFormPrevious />
              </button>
              <button
                type="button"
                disabled={!pagination.has_prev_page}
                onClick={() => onPageChange(page - 1)}
                className={`${buttonBase} rounded-2xl border border-slate-300 cursor-pointer bg-white text-slate-700 ${!pagination.has_prev_page ? 'cursor-not-allowed opacity-50' : 'hover:bg-slate-50'}`}
              >
                Prev
              </button>
              {pages.map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => onPageChange(pageNumber)}
                  className={`${buttonBase} rounded-2xl cursor-pointer ${pageNumber === page ? 'bg-indigo-600 text-white' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                disabled={!pagination.has_next_page}
                onClick={() => onPageChange(page + 1)}
                className={`${buttonBase} rounded-2xl border border-slate-300 cursor-pointer bg-white text-slate-700 ${!pagination.has_next_page ? 'cursor-not-allowed opacity-50' : 'hover:bg-slate-50'}`}
              >
                Next
              </button>
              <button
                type="button"
                disabled={page === pagination.total_pages}
                onClick={() => onPageChange(pagination.total_pages)}
                className={`${buttonBase} rounded-2xl border border-slate-300 cursor-pointer bg-white text-slate-700 ${page === pagination.total_pages ? 'cursor-not-allowed opacity-50' : 'hover:bg-slate-50'}`}
              >
              <GrFormNext />
              </button>
            </div>
          </div>
        )}
      </div>

      {deleteConfirm && (
        <Modal
          title="Confirm Delete"
          onClose={() => setDeleteConfirm(null)}
        >
          <div className="space-y-4">
            <p className="text-slate-600">
              Are you sure you want to delete <strong>{deleteConfirm.studentName}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-2xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 cursor-pointer"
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
