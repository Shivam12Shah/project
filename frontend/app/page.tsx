import Link from 'next/link';

export default function Home() {
  return (
    <main className="container mx-auto p-6">
      <div className="max-w-xl mx-auto text-center">
        <h1 className="text-3xl font-bold mb-4">Task Management System</h1>
        <p className="text-gray-600 mb-6">A modern to-do style app with priorities.</p>
        <div className="flex gap-3 justify-center">
          <Link className="btn btn-primary" href="/auth/login">Login</Link>
          <Link className="btn btn-secondary" href="/auth/register">Register</Link>
        </div>
      </div>
    </main>
  );
}


