import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

export function renderPublicRoute(path: string): string {
  // App reads the initial path during server rendering; keep this adapter typed
  // independently from the browser-facing App prop declaration.
  return renderToString(React.createElement(App as React.ComponentType<any>, { initialPath: path }));
}
