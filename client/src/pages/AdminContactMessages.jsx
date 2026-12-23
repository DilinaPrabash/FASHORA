import { useEffect, useState } from "react";
import {
  Mail,
  User,
  CalendarDays,
  Trash2,
  RefreshCw,
  MessageSquare,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  X,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AdminContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const token = localStorage.getItem("token");

  // Fetch contact messages
  const fetchMessages = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/contact`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load messages.");
      }

      setMessages(Array.isArray(data) ? data : []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  // Delete contact message
  const handleDelete = async () => {
    if (!deleteId) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/contact/${deleteId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete message.");
      }

      setMessages((prev) =>
        prev.filter((message) => message._id !== deleteId)
      );

      setSuccess("Message deleted successfully.");
      setDeleteId(null);
    } catch (error) {
      setError(error.message);
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Unknown date";

    return new Date(date).toLocaleString("en-LK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6 text-white">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#d6bd91]">
            Contact Messages
          </h1>

          <p className="text-gray-400 text-sm mt-2">
            View and manage customer inquiries.
          </p>
        </div>

        <button
          onClick={fetchMessages}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg
          border border-[#d6bd91]/30 text-[#d6bd91]
          hover:bg-[#d6bd91] hover:text-black transition
          disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Total Messages */}
      <div className="bg-[#151515] border border-[#d6bd91]/20 rounded-xl p-5">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-[#d6bd91]/10 text-[#d6bd91]">
            <Mail size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-400">
              Total Messages
            </p>

            <h2 className="text-2xl font-bold text-[#d6bd91]">
              {messages.length}
            </h2>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-lg
          bg-red-500/10 border border-red-500/30 text-red-400">
          <AlertCircle size={20} />
          <p className="flex-1 text-sm">{error}</p>

          <button onClick={() => setError("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-3 p-4 rounded-lg
          bg-green-500/10 border border-green-500/30 text-green-400">
          <CheckCircle size={20} />
          <p className="flex-1 text-sm">{success}</p>

          <button onClick={() => setSuccess("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="py-16 flex flex-col items-center gap-3 text-gray-400">
          <LoaderCircle size={30} className="animate-spin text-[#d6bd91]" />
          Loading messages...
        </div>

      ) : messages.length === 0 ? (

        /* Empty State */
        <div className="py-16 bg-[#151515] border border-white/10 rounded-xl
          flex flex-col items-center text-center">
          <MessageSquare size={45} className="text-[#d6bd91]/50 mb-4" />

          <h2 className="text-xl font-semibold">
            No Contact Messages
          </h2>

          <p className="text-gray-400 text-sm mt-2">
            Customer messages will appear here.
          </p>
        </div>

      ) : (

        /* Messages List */
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message._id}
              className="bg-[#151515] border border-white/10
              hover:border-[#d6bd91]/40 rounded-xl p-5 transition"
            >
              <div className="flex flex-wrap justify-between gap-4">

                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#d6bd91]/10
                    text-[#d6bd91] flex items-center justify-center">
                    <User size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg">
                      {message.name}
                    </h3>

                    <p className="text-sm text-gray-400 break-all">
                      {message.email}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSuccess("");
                    setDeleteId(message._id);
                  }}
                  className="self-start flex items-center gap-2 px-3 py-2
                  rounded-lg text-red-400 bg-red-500/10
                  hover:bg-red-500/20 transition text-sm"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>

              <div className="border-t border-white/10 mt-4 pt-4">
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Subject
                </p>

                <h4 className="text-[#d6bd91] font-semibold mt-1">
                  {message.subject}
                </h4>

                <p className="text-gray-300 mt-3 leading-relaxed
                  whitespace-pre-wrap break-words">
                  {message.message}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500 mt-4">
                <CalendarDays size={15} />
                {formatDate(message.createdAt)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-[100] bg-black/75
          flex items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="w-full max-w-md bg-[#181818] border border-white/10
            rounded-2xl p-6 shadow-2xl"
          >
            <div className="w-12 h-12 rounded-full bg-red-500/10
              text-red-400 flex items-center justify-center mb-4">
              <Trash2 size={24} />
            </div>

            <h2 id="delete-title" className="text-xl font-bold">
              Delete Message?
            </h2>

            <p className="text-gray-400 text-sm mt-2">
              Are you sure you want to delete this message?
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-lg border border-white/20
                hover:bg-white/5 transition"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-red-600
                hover:bg-red-700 text-white transition
                disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}