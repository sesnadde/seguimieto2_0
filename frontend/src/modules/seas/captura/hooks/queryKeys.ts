// Centralized React Query keys so reads and the invalidations in AppContext /
// mutations stay in sync.
// Plataforma UPPSNA: todas las llaves llevan el prefijo del módulo para no chocar
// con otras consultas en el QueryClient compartido.
const P = 'seas-captura' as const;
export const qk = {
  estados: [P, 'estados'] as const,
  reporterProfiles: [P, 'profiles', 'reporters'] as const,
  estructura: [P, 'estructura'] as const,
  periodos: [P, 'periodos'] as const,
  archivedPeriodos: [P, 'periodos', 'archived'] as const,
  activePeriodo: [P, 'periodo', 'active'] as const,
  latestReportedPeriodo: [P, 'periodo', 'latest-reported'] as const,
  reports: (periodoId: string | undefined) => [P, 'reports', periodoId] as const,
  report: (estadoId: string | undefined, periodoId: string | undefined) =>
    [P, 'report', estadoId, periodoId] as const,
};
