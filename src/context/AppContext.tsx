import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createDefaultSettings, createEmptyOrganization } from '../constants';
import { translate, type TranslationKey } from '../i18n/translations';
import {
  clearAllLocalData,
  clearPersistedState,
  loadOnboarding,
  loadPersistedState,
  saveOnboarding,
  savePersistedState,
  type OnboardingState,
} from '../lib/storage';
import { createId, deepClone, normalizeStudentId } from '../lib/utils';
import { builtInTemplates } from '../templates/builtInTemplates';
import type {
  AppSettings,
  CardTemplate,
  DesignerSettings,
  InterfaceLanguage,
  OrganizationSettings,
  Student,
} from '../types';

type NoticeType = 'success' | 'error' | 'info';

interface Notice {
  id: string;
  message: string;
  type: NoticeType;
}

interface AppContextValue {
  lang: InterfaceLanguage;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  org: OrganizationSettings;
  setOrg: (updater: (current: OrganizationSettings) => OrganizationSettings) => void;
  students: Student[];
  templates: CardTemplate[];
  settings: AppSettings;
  onboarding: OnboardingState;
  notice: Notice | null;
  notify: (message: string, type?: NoticeType) => void;
  dismissNotice: () => void;
  acceptPrivacy: () => void;
  completeSetup: () => void;
  clearAll: () => void;
  updateSettings: (updater: (current: AppSettings) => AppSettings) => void;
  updateDesigner: (updater: (current: DesignerSettings) => DesignerSettings) => void;
  addStudent: (student: Student) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  importStudents: (rows: Student[], sourceName: string) => number;
  setSelectedStudentIds: (ids: string[]) => void;
  duplicateTemplate: (id: string) => string | null;
  updateTemplate: (template: CardTemplate) => void;
  deleteTemplate: (id: string) => void;
  getTemplate: (id: string) => CardTemplate | null;
}

const AppContext = createContext<AppContextValue | null>(null);

function initialState(): {
  org: OrganizationSettings;
  students: Student[];
  templates: CardTemplate[];
  settings: AppSettings;
  onboarding: OnboardingState;
} {
  const onboarding = loadOnboarding();
  const persisted = loadPersistedState();
  const defaults = createDefaultSettings();
  const customTemplates = persisted?.templates ?? [];
  return {
    org: persisted?.org ?? createEmptyOrganization(),
    students: persisted?.students ?? [],
    templates: [...builtInTemplates, ...customTemplates],
    settings: {
      ...defaults,
      ...(persisted?.settings ?? {}),
      designer: { ...defaults.designer, ...(persisted?.settings?.designer ?? {}) },
      privacyAccepted: onboarding.privacyAccepted,
      setupComplete: onboarding.setupComplete,
    },
    onboarding,
  };
}

export function AppProvider({ children }: { children: ReactNode }): JSX.Element {
  const [initial] = useState(initialState);
  const [org, setOrgState] = useState<OrganizationSettings>(initial.org);
  const [students, setStudents] = useState<Student[]>(initial.students);
  const [templates, setTemplates] = useState<CardTemplate[]>(initial.templates);
  const [settings, setSettings] = useState<AppSettings>(initial.settings);
  const [onboarding, setOnboarding] = useState<OnboardingState>(initial.onboarding);
  const [notice, setNotice] = useState<Notice | null>(null);

  const lang = org.interfaceLang;
  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => translate(lang, key, params),
    [lang],
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    saveOnboarding(onboarding);
  }, [onboarding]);

  useEffect(() => {
    if (!settings.remember) {
      clearPersistedState();
      return;
    }
    savePersistedState({
      version: 1,
      settings,
      org,
      students,
      templates: templates.filter((template) => template.isCustom),
    });
  }, [settings.remember, settings, org, students, templates]);

  const notify = useCallback((message: string, type: NoticeType = 'info') => {
    setNotice({ id: createId(), message, type });
  }, []);

  const dismissNotice = useCallback(() => setNotice(null), []);

  const acceptPrivacy = useCallback(() => {
    setOnboarding((current) => ({ ...current, privacyAccepted: true }));
    setSettings((current) => ({ ...current, privacyAccepted: true }));
  }, []);

  const completeSetup = useCallback(() => {
    setOnboarding((current) => ({ ...current, setupComplete: true }));
    setSettings((current) => ({ ...current, setupComplete: true }));
  }, []);

  const clearAll = useCallback(() => {
    clearAllLocalData();
    const fresh = createDefaultSettings();
    setOrgState(createEmptyOrganization());
    setStudents([]);
    setTemplates([...builtInTemplates]);
    setSettings(fresh);
    setOnboarding({ privacyAccepted: false, setupComplete: false });
    setNotice(null);
  }, []);

  const updateSettings = useCallback((updater: (current: AppSettings) => AppSettings) => {
    setSettings((current) => updater(current));
  }, []);

  const updateDesigner = useCallback((updater: (current: DesignerSettings) => DesignerSettings) => {
    setSettings((current) => ({
      ...current,
      designer: updater(current.designer),
    }));
  }, []);

  const setOrg = useCallback((updater: (current: OrganizationSettings) => OrganizationSettings) => {
    setOrgState((current) => updater(current));
  }, []);

  const addStudent = useCallback((student: Student) => {
    setStudents((current) => [...current, student]);
  }, []);

  const updateStudent = useCallback((student: Student) => {
    setStudents((current) => current.map((item) => (item.id === student.id ? student : item)));
  }, []);

  const deleteStudent = useCallback((id: string) => {
    setStudents((current) => current.filter((student) => student.id !== id));
    setSettings((current) => ({
      ...current,
      designer: {
        ...current.designer,
        selectedStudentIds: current.designer.selectedStudentIds.filter((value) => value !== id),
        selectedStudentId: current.designer.selectedStudentId === id ? null : current.designer.selectedStudentId,
      },
    }));
  }, []);

  const importStudents = useCallback((rows: Student[], sourceName: string) => {
    const existing = new Set(students.map((student) => normalizeStudentId(student.studentId)));
    const additions: Student[] = [];
    for (const row of rows) {
      const key = normalizeStudentId(row.studentId);
      if (existing.has(key)) continue;
      existing.add(key);
      additions.push(row);
    }
    setStudents((current) => [...current, ...additions]);
    setSettings((current) => ({
      ...current,
      lastImport: new Date().toISOString(),
    }));
    if (sourceName) {
      // The file name is intentionally not stored with student data.
      void sourceName;
    }
    return additions.length;
  }, [students]);

  const setSelectedStudentIds = useCallback((ids: string[]) => {
    setSettings((current) => ({ ...current, designer: { ...current.designer, selectedStudentIds: ids } }));
  }, []);

  const duplicateTemplate = useCallback((id: string) => {
    const source = templates.find((template) => template.id === id);
    if (!source) return null;
    const copy: CardTemplate = {
      ...deepClone(source),
      id: createId(),
      name: `${source.name} ${translate(lang, 'templates.duplicateName')}`,
      nameAr: `${source.nameAr} نسخة`,
      isCustom: true,
      basedOn: source.id,
    };
    setTemplates((current) => [...current, copy]);
    return copy.id;
  }, [lang, templates]);

  const updateTemplate = useCallback((template: CardTemplate) => {
    setTemplates((current) => current.map((item) => (item.id === template.id ? template : item)));
  }, []);

  const deleteTemplate = useCallback((id: string) => {
    setTemplates((current) => current.filter((template) => template.id !== id || !template.isCustom));
    setSettings((current) => ({
      ...current,
      designer: {
        ...current.designer,
        templateId: current.designer.templateId === id ? 'modern-academic' : current.designer.templateId,
      },
    }));
  }, []);

  const getTemplate = useCallback(
    (id: string) => templates.find((template) => template.id === id) ?? null,
    [templates],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      t,
      org,
      setOrg,
      students,
      templates,
      settings,
      onboarding,
      notice,
      notify,
      dismissNotice,
      acceptPrivacy,
      completeSetup,
      clearAll,
      updateSettings,
      updateDesigner,
      addStudent,
      updateStudent,
      deleteStudent,
      importStudents,
      setSelectedStudentIds,
      duplicateTemplate,
      updateTemplate,
      deleteTemplate,
      getTemplate,
    }),
    [
      lang,
      t,
      org,
      setOrg,
      students,
      templates,
      settings,
      onboarding,
      notice,
      notify,
      dismissNotice,
      acceptPrivacy,
      completeSetup,
      clearAll,
      updateSettings,
      updateDesigner,
      addStudent,
      updateStudent,
      deleteStudent,
      importStudents,
      setSelectedStudentIds,
      duplicateTemplate,
      updateTemplate,
      deleteTemplate,
      getTemplate,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}

export function useI18n(): Pick<AppContextValue, 'lang' | 't'> {
  const { lang, t } = useApp();
  return { lang, t };
}
