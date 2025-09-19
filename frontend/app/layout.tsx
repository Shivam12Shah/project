import './globals.css';
import React from 'react';

export const metadata = {
  title: 'Task Management',
  description: 'To-do style task management system'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}


