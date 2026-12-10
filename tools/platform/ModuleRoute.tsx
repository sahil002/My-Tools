import React, { lazy, Suspense, useMemo } from 'react';
import { getRegisteredModule } from './moduleRegistry';

interface ModuleRouteProps {
  moduleId: string;
}

export function ModuleRoute({ moduleId }: ModuleRouteProps) {
  const registered = getRegisteredModule(moduleId);
  const ModuleView = useMemo(
    () => registered ? lazy(registered.load) : null,
    [registered]
  );

  if (!registered || registered.manifest.status === 'disabled' || !ModuleView) {
    return (
      <section className="mx-auto max-w-3xl rounded-2xl border border-[#EDE9FE] bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-[#1E1035]">Tool not available</h1>
        <p className="mt-2 text-sm text-[#6D6582]">This modular tool is not published or the address is incorrect.</p>
      </section>
    );
  }

  return (
    <Suspense fallback={
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#EDE9FE] bg-white p-8 text-sm text-[#6D6582]" role="status">
        Loading {registered.manifest.name}…
      </div>
    }>
      <ModuleView />
    </Suspense>
  );
}
