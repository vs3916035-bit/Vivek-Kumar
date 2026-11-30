import { doc, getDoc } from 'firebase/firestore';
import { firestoreDb, isFirebaseConfigured } from '../firebase/config';
import { buildStructuredImportPreview, parseCsvMenu } from '../data/seedData';
import { ImportedMenuDraft, OwnerSession, UserRole } from '../types';

export function restaurantCollectionPath(restaurantId: string, subcollection: string): string {
  return `restaurants/${restaurantId}/${subcollection}`;
}

export interface MenuExtractionResult {
  drafts: ImportedMenuDraft[];
  sourceLabel: string;
  mode: 'client-csv-parser' | 'server-ai-endpoint' | 'local-demo-extractor';
  notice: string;
}

/**
 * Verifies role-based access control against Firestore `restaurants/{restaurantId}/members/{uid}`.
 * In production, custom claims & Cloud Functions enforce write rules server-side.
 */
export async function verifyFirebaseMemberRole(
  restaurantId: string,
  uid: string,
  email: string,
  displayName: string
): Promise<OwnerSession | null> {
  if (!isFirebaseConfigured || !firestoreDb) return null;
  try {
    const memberRef = doc(firestoreDb, restaurantCollectionPath(restaurantId, 'members'), uid);
    const snap = await getDoc(memberRef);
    if (!snap.exists()) return null;
    const data = snap.data() as { role?: UserRole };
    if (data.role !== 'owner' && data.role !== 'manager') return null;
    return {
      uid,
      email,
      displayName: displayName || email,
      role: data.role,
      restaurantId,
      authMethod: 'firebase-rbac',
    };
  } catch {
    return null;
  }
}

/**
 * AI-Powered Menu Extraction pipeline:
 * - CSV/TSV files are parsed deterministically right in the browser.
 * - PDF, Excel, and Menu Image files call the configured server-side Cloud Function URL
 *   (`VITE_MENU_AI_EXTRACTION_ENDPOINT`) so private Gemini API keys never ship in the browser.
 * - If no server endpoint is configured yet, stages editable demo extraction rows honestly.
 */
export async function extractMenuFromUpload(file: File): Promise<MenuExtractionResult> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';

  if (ext === 'csv' || ext === 'txt') {
    const text = await file.text();
    const parsed = parseCsvMenu(text);
    if (parsed.length > 0) {
      return {
        drafts: parsed,
        sourceLabel: 'CSV / TSV Spreadsheet',
        mode: 'client-csv-parser',
        notice: `Parsed ${parsed.length} rows directly from ${file.name}. Review and edit before publishing.`,
      };
    }
  }

  const serverEndpoint = import.meta.env.VITE_MENU_AI_EXTRACTION_ENDPOINT;
  if (serverEndpoint) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(serverEndpoint, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = (await res.json()) as { items?: ImportedMenuDraft[] };
        if (Array.isArray(data.items) && data.items.length > 0) {
          return {
            drafts: data.items,
            sourceLabel: `Server AI (${ext.toUpperCase()})`,
            mode: 'server-ai-endpoint',
            notice: `Server AI extracted ${data.items.length} menu items from ${file.name}.`,
          };
        }
      }
    } catch {
      // Fall back honestly below if server endpoint is unreachable
    }
  }

  const label =
    ext === 'pdf'
      ? 'PDF Menu Sheet'
      : ext === 'xlsx' || ext === 'xls'
        ? 'Excel Workbook'
        : 'Menu Photo / Scan';

  return {
    drafts: buildStructuredImportPreview(file.name, label),
    sourceLabel: `${label} (Demo Extractor)`,
    mode: 'local-demo-extractor',
    notice: `Demo preview staged for ${file.name}. Connect a Firebase Cloud Function at VITE_MENU_AI_EXTRACTION_ENDPOINT for live server-side AI OCR without exposing API keys.`,
  };
}
