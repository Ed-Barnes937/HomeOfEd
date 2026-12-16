export const COMPLETENESS_PROBE_KEY = '__boingCompletenessProbe'

export interface CompletenessProbeApi {
  missingFromEveryTheme(): string[]
}
