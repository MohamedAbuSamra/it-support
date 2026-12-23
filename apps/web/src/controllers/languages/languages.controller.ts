import {
  enabledUiLanguages,
  languagesClient,
  listEnabledLanguages,
  rememberEnabledLanguages,
} from '@/models/languages'
import type { Language, LanguageEnabledWrite } from '@it-support/shared'

export const languagesController = {
  listEnabled: listEnabledLanguages,
  listAll: () => languagesClient.list(),
  enabledForUi: enabledUiLanguages,
  rememberEnabled: rememberEnabledLanguages,
  setEnabled: (id: number, input: LanguageEnabledWrite): Promise<Language> =>
    languagesClient.setEnabled(id, input),
}
