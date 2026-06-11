
import { IoClose } from "react-icons/io5";

export function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-2xl cursor-pointer bg-slate-100 px-3 py-1 text-xl font-semibold text-slate-700 transition hover:bg-slate-200"
            type="button"
          >
            <IoClose className="my-1" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
