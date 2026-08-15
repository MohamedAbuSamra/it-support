import { languagesClient, listEnabledLanguages } from '@/models/languages'
import type { Language, LanguageEnabledWrite } from '@aumet-help/shared'

export const languagesController = {
  listEnabled: listEnabledLanguages,
  listAll: () => languagesClient.list(),
  setEnabled: (id: number, input: LanguageEnabledWrite): Promise<Language> =>
    languagesClient.setEnabled(id, input),
}
