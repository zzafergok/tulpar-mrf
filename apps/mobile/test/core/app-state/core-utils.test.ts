import { compareSemver } from '@/core/app-state/force-update';
import { queryAsyncMMKVStorage, zustandMMKVStorage } from '@/core/storage/mmkv';

describe('force update & storage helpers', () => {
  it('compares semantic versions accurately', () => {
    expect(compareSemver('1.0.0', '1.0.1')).toBe(-1);
    expect(compareSemver('1.2.0', '1.2.0')).toBe(0);
    expect(compareSemver('2.0.0', '1.9.9')).toBe(1);
  });

  it('persists and deletes values in MMKV storage adapters', async () => {
    zustandMMKVStorage.setItem('theme', 'dark');
    expect(zustandMMKVStorage.getItem('theme')).toBe('dark');
    zustandMMKVStorage.removeItem('theme');
    expect(zustandMMKVStorage.getItem('theme')).toBeNull();

    await queryAsyncMMKVStorage.setItem('cache-key', '{"ok":true}');
    expect(await queryAsyncMMKVStorage.getItem('cache-key')).toBe('{"ok":true}');
    await queryAsyncMMKVStorage.removeItem('cache-key');
    expect(await queryAsyncMMKVStorage.getItem('cache-key')).toBeNull();
  });
});
