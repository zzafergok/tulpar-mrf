import fs from 'node:fs';
import path from 'node:path';

const rawName = process.argv[2]?.trim();

if (!rawName || !/^[a-z][a-z0-9-]*$/.test(rawName)) {
  console.error('Usage: pnpm feature:create <kebab-case-name>');
  process.exit(1);
}

const featureName = rawName;
const camel = featureName.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
const pascal = camel.charAt(0).toUpperCase() + camel.slice(1);

const baseDir = path.resolve(process.cwd(), 'apps/mobile/src/features', featureName);
const testDir = path.resolve(process.cwd(), 'apps/mobile/test/features', featureName);

if (fs.existsSync(baseDir)) {
  console.error(`Feature '${featureName}' already exists at ${baseDir}`);
  process.exit(1);
}

for (const d of ['api', 'hooks', 'screens', 'components']) {
  fs.mkdirSync(path.join(baseDir, d), { recursive: true });
}
fs.mkdirSync(testDir, { recursive: true });

fs.writeFileSync(
  path.join(baseDir, 'schemas.ts'),
  `import { z } from 'zod';

export const ${pascal}ItemSchema = z.object({
  title: z.string().trim().min(2).max(120),
  createdAt: z.number(),
});

export type ${pascal}Item = z.infer<typeof ${pascal}ItemSchema> & { id: string };
`,
);

fs.writeFileSync(
  path.join(baseDir, 'api', `${featureName}.repository.ts`),
  `import { getDocs, limit, query, typedCollection } from '@/core/firebase/firestore';
import { ${pascal}ItemSchema, type ${pascal}Item } from '../schemas';

export const ${camel}Repository = {
  async list(limitCount = 20): Promise<${pascal}Item[]> {
    const col = typedCollection('${featureName}', ${pascal}ItemSchema);
    const snap = await getDocs(query(col.ref, limit(limitCount)));
    return snap.docs
      .map((docSnap) => col.parseSnapshot(docSnap))
      .filter((item): item is ${pascal}Item => item !== null);
  },
};
`,
);

fs.writeFileSync(
  path.join(baseDir, 'hooks', `use${pascal}.ts`),
  `import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/query/query-keys';
import { ${camel}Repository } from '../api/${featureName}.repository';

export function use${pascal}() {
  return useQuery({
    queryKey: queryKeys.feature('${featureName}'),
    queryFn: () => ${camel}Repository.list(),
  });
}
`,
);

fs.writeFileSync(
  path.join(baseDir, 'screens', `${pascal}Screen.tsx`),
  `import React from 'react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { use${pascal} } from '../hooks/use${pascal}';

export function ${pascal}Screen() {
  const { data, isLoading } = use${pascal}();

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <Screen>
      <Header title="${pascal}" />
      {data && data.length > 0 ? (
        data.map((item) => (
          <Card key={item.id}>
            <Text variant="heading">{item.title}</Text>
          </Card>
        ))
      ) : (
        <EmptyState />
      )}
    </Screen>
  );
}
`,
);

fs.writeFileSync(
  path.join(baseDir, 'index.ts'),
  `export { ${pascal}Screen } from './screens/${pascal}Screen';
export { use${pascal} } from './hooks/use${pascal}';
export { ${pascal}ItemSchema, type ${pascal}Item } from './schemas';
`,
);

fs.writeFileSync(
  path.join(testDir, `${featureName}.test.tsx`),
  `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react-native';
import React from 'react';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '@/core/i18n';
import { ${pascal}Screen } from '@/features/${featureName}';
import { ${camel}Repository } from '@/features/${featureName}/api/${featureName}.repository';

jest.mock('@/features/${featureName}/api/${featureName}.repository', () => ({
  ${camel}Repository: {
    list: jest.fn(),
  },
}));

describe('${featureName} feature', () => {
  it('renders items returned from repository', async () => {
    jest.mocked(${camel}Repository.list).mockResolvedValueOnce([
      { id: '1', title: 'Sample ${pascal}', createdAt: Date.now() },
    ]);

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    const { getByText } = await render(
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={qc}>
          <${pascal}Screen />
        </QueryClientProvider>
      </I18nextProvider>,
    );

    await waitFor(() => {
      expect(getByText('Sample ${pascal}')).toBeTruthy();
    });
    qc.clear();
  });
});
`,
);

console.info(`Scaffolded feature '${featureName}' at ${baseDir} and tests at ${testDir}`);
