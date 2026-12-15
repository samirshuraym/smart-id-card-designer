import {
  ONBOARDING_KEY,
  STORAGE_KEY,
  STORAGE_VERSION,
  createDefaultSettings,
  createEmptyOrganization,
} from '../constants';
import type { PersistedState } from '../types';

export interface OnboardingState {
  privacyAccepted: boolean;
  setupComplete: boolean;
}

const defaultOnboarding: OnboardingState = {
  privacyAccepted: false,
  setupComplete: false,
};

function storage(): Storage | null {
  return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
}

export function loadOnboarding(): OnboardingState {
  const store = storage();
  if (!store) return { ...defaultOnboarding };
  try {
    const raw = store.getItem(ONBOARDING_KEY);
    if (!raw) return { ...defaultOnboarding };
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    return {
      privacyAccepted: parsed.privacyAccepted === true,
      setupComplete: parsed.setupComplete === true,
    };
  } catch {
    return { ...defaultOnboarding };
  }
}

export function saveOnboarding(state: OnboardingState): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(ONBOARDING_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable or full. The app continues in session memory.
  }
}

export function loadPersistedState(): PersistedState | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (parsed.version !== STORAGE_VERSION) return null;
    const defaults = createDefaultSettings();
    return {
      version: STORAGE_VERSION,
      settings: {
        ...defaults,
        ...(parsed.settings ?? {}),
        designer: { ...defaults.designer, ...(parsed.settings?.designer ?? {}) },
      },
      org: { ...createEmptyOrganization(), ...(parsed.org ?? {}) },
      students: Array.isArray(parsed.students) ? parsed.students : [],
      templates: Array.isArray(parsed.templates) ? parsed.templates : [],
    };
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedState): boolean {
  const store = storage();
  if (!store) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedState(): void {
  storage()?.removeItem(STORAGE_KEY);
}

export function clearAllLocalData(): void {
  const store = storage();
  if (!store) return;
  store.removeItem(STORAGE_KEY);
  store.removeItem(ONBOARDING_KEY);
}
