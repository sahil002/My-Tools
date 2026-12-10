/**
 * Compatibility adapter for ZIP-uploaded tools.
 *
 * Keep the existing implementation and Supabase Storage paths unchanged while
 * consumers migrate to this stable import boundary. New ZIP-runtime behavior
 * belongs under this folder; do not place code-built SaaS modules here.
 */
export {
  validateAndExtractZip,
  generateSampleToolZip,
  saveCustomTool,
  getAllToolsList,
  toggleToolStatus,
  removeCustomTool,
} from '../../src/services/customToolsService';

export type {
  FileManifestItem,
  ZipValidationResult,
  ToolListItem,
} from '../../src/services/customToolsService';

export {
  getAllDBCustomTools,
  getDBCustomToolBySlug,
  putDBCustomTool,
  deleteDBCustomTool,
  getDBStatusOverrides,
  setDBStatusOverride,
} from '../../src/services/toolStorageDB';

export type { DBToolRecord } from '../../src/services/toolStorageDB';
