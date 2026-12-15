import { createDefaultSettings, createEmptyOrganization, STORAGE_KEY, ONBOARDING_KEY } from '../constants';
import {
  clearAllLocalData,
  clearPersistedState,
  loadOnboarding,
  loadPersistedState,
  saveOnboarding,
  savePersistedState,
} from '../lib/storage';

describe('local storage', () => {
  it('saves and restores remembered state', () => {
    const settings = { ...createDefaultSettings(), remember: true, lastImport: '2026-01-01T00:00:00.000Z' };
    const org = { ...createEmptyOrganization(), nameEn: 'Test Academy' };
    expect(
      savePersistedState({ version: 1, settings, org, students: [], templates: [] }),
    ).toBe(true);
    const loaded = loadPersistedState();
    expect(loaded?.org.nameEn).toBe('Test Academy');
    expect(loaded?.settings.lastImport).toBe(settings.lastImport);
    clearPersistedState();
    expect(loadPersistedState()).toBeNull();
  });

  it('stores onboarding separately and clears every key', () => {
    saveOnboarding({ privacyAccepted: true, setupComplete: true });
    expect(loadOnboarding()).toEqual({ privacyAccepted: true, setupComplete: true });
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(ONBOARDING_KEY)).not.toBeNull();
    clearAllLocalData();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(ONBOARDING_KEY)).toBeNull();
    expect(loadOnboarding()).toEqual({ privacyAccepted: false, setupComplete: false });
  });
});
