"use client";

export function TabPageSkeleton() {
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-32 pt-8">
      <div className="h-8 w-40 rounded-xl skeleton" />
      <div className="mt-3 h-4 w-56 rounded-lg skeleton" />

      <div className="mt-8 h-28 rounded-3xl skeleton" />

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="h-28 rounded-3xl skeleton" />
        <div className="h-28 rounded-3xl skeleton" />
        <div className="h-28 rounded-3xl skeleton" />
        <div className="h-28 rounded-3xl skeleton" />
      </div>

      <div className="mt-5 h-36 rounded-3xl skeleton" />
    </main>
  );
}
