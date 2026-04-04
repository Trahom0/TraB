import { Link } from "react-router-dom";

export function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center space-y-4">
        <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">Unauthorized</h2>
        <p className="text-[var(--color-text-secondary)]">You do not have permission to view this page.</p>
        <Link
          to="/"
          className="inline-block px-4 py-2 rounded-full bg-[var(--color-success)] text-white text-sm font-medium hover:bg-[var(--color-primary-dark)] transition-all duration-200"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
