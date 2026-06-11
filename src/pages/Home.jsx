import { useCallback, useEffect, useState } from "react";
import Swal from 'sweetalert2';
import { studentService } from "../services/api";
import { Alert } from "../components/ui/Alert";
import { Modal } from "../components/ui/Modal";
import { StudentForm } from "../components/forms/StudentForm";
import { StudentDetail } from "../components/StudentDetail";
import { StudentTable } from "../components/StudentTable";
import { FaPlus } from "react-icons/fa6";
import { FcManager } from "react-icons/fc";

export default function Home() {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // const [success, setSuccess] = useState("");

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const [modal, setModal] = useState(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await studentService.getAll({
        page,
        limit,
        search: search || undefined,
      });
      setStudents(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err?.message || "Unable to load students");
    } finally {
      setLoading(false);
    }
  }, [page, limit, search]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchStudents();
  }, [fetchStudents]);

  const handleSearch = (event) => {
    event.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  const handleDelete = async (id, name) => {
    console.log("Delete student", name);
    try {
      await studentService.delete(id);
      showSuccess("Student deleted successfully");
      fetchStudents();
    } catch (err) {
      setError(err?.message || "Unable to delete student");
    }
  };

  const showSuccess = (message) => {
    Swal.fire({
      icon: 'success',
      title: "Thank You",
      text:message,
      timer: 1000,
    });


  };

  const closeModal = () => setModal(null);

  const renderStats = () => {
    if (!pagination) return null;

    return (
      <div className="grid gap-4 sm:grid-cols-4 mb-6">
        {[
          [
            "Total Students",
            pagination.total_records,
            "border-indigo-500 text-indigo-600",
          ],
          [
            "Current Page",
            pagination.current_page,
            "border-sky-500 text-sky-600",
          ],
          [
            "Total Pages",
            pagination.total_pages,
            "border-emerald-500 text-emerald-600",
          ],
          ["Per Page", pagination.per_page, "border-amber-500 text-amber-600"],
        ].map(([label, value, borderColor]) => (
          <div
            key={label}
            className={`rounded-3xl border-t-6 bg-white p-5 shadow-sm ${borderColor}`}
          >
            <div className="text-3xl font-extrabold">{value}</div>
            <div className="mt-2 text-[15px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              {label}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3 text-slate-950">
            <span className="text-4xl">
              <FcManager />
            </span>
            <h1 className="text-2xl font-medium">Student Management</h1>
          </div>
          <button
            type="button"
            onClick={() => setModal({ type: "add" })}
            className="flex items-center gap-2 rounded-2xl bg-indigo-600 cursor-pointer px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <FaPlus />
            <span>Add Student</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="space-y-4">
          {error && <Alert type="error" msg={error} />}
          {renderStats()}
          <StudentTable
            loading={loading}
            students={students}
            page={page}
            limit={limit}
            pagination={pagination}
            search={search}
            searchInput={searchInput}
            setSearchInput={setSearchInput}
            onSearch={handleSearch}
            onClearSearch={handleClearSearch}
            onView={(student) => setModal({ type: "detail", data: student })}
            onEdit={(student) => setModal({ type: "edit", data: student })}
            onDelete={handleDelete}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </div>
      </main>

      {modal?.type === "add" && (
        <Modal title="Add New Student" onClose={closeModal}>
          <StudentForm
            key="add-student"
            onSave={async (form) => {
              await studentService.create(form);
              closeModal();
              showSuccess("Student added successfully");
              fetchStudents();
            }}
            onClose={closeModal}
          />
        </Modal>
      )}

      {modal?.type === "edit" && (
        <Modal title="Edit Student" onClose={closeModal}>
          <StudentForm
            key={modal.data?.id ?? 'edit-student'}
            initial={modal.data}
            onSave={async (form) => {
              await studentService.update(modal.data.id, form);
              closeModal();
              showSuccess("Student updated successfully");
              fetchStudents();
            }}
            onClose={closeModal}
          />
        </Modal>
      )}

      {modal?.type === "detail" && (
        <Modal title="Student Details" onClose={closeModal}>
          <StudentDetail
            studentId={modal.data.id}
            onClose={closeModal}
            onEdit={(student) => setModal({ type: "edit", data: student })}
          />
        </Modal>
      )}
    </div>
  );
}
