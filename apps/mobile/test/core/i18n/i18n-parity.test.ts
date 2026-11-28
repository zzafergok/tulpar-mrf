import enAuth from '@/core/i18n/locales/en/auth.json';
import enCommon from '@/core/i18n/locales/en/common.json';
import enErrors from '@/core/i18n/locales/en/errors.json';
import enSettings from '@/core/i18n/locales/en/settings.json';
import trAuth from '@/core/i18n/locales/tr/auth.json';
import trCommon from '@/core/i18n/locales/tr/common.json';
import trErrors from '@/core/i18n/locales/tr/errors.json';
import trSettings from '@/core/i18n/locales/tr/settings.json';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return collectKeys(value as Record<string, unknown>, full);
    }
    return [full];
  });
}

describe('i18n locale key parity', () => {
  it('ensures Turkish and English JSON files share identical keys across all namespaces', () => {
    const pairs: [string, Record<string, unknown>, Record<string, unknown>][] = [
      ['common', trCommon, enCommon],
      ['auth', trAuth, enAuth],
      ['errors', trErrors, enErrors],
      ['settings', trSettings, enSettings],
    ];

    for (const [namespace, tr, en] of pairs) {
      expect({ namespace, keys: collectKeys(tr).sort() }).toEqual({
        namespace,
        keys: collectKeys(en).sort(),
      });
    }
  });
});
