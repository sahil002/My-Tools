import type { ComponentType } from 'react';

export type ToolModuleStatus = 'development' | 'active' | 'disabled';
export type ToolDeliveryType = 'modular' | 'zip-uploaded';

export interface ToolModuleManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  deliveryType: 'modular';
  status: ToolModuleStatus;
  route: string;
  category: string;
  featureKeys: string[];
  defaultVisibility: 'private' | 'public';
}

export interface ToolModuleEntry {
  default: ComponentType;
}

export interface RegisteredToolModule {
  manifest: ToolModuleManifest;
  load: () => Promise<ToolModuleEntry>;
}
