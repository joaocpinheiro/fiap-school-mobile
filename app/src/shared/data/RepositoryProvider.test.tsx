import { renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { guardianRepository } from './defaultRepository';
import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';
import { RepositoryProvider, useRepository } from './RepositoryProvider';

test('entrega o repositório trocado pelo teste', async () => {
  const custom = createJsonGuardianRepository(guardians, 0);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <RepositoryProvider repository={custom}>{children}</RepositoryProvider>
  );

  const { result } = await renderHook(() => useRepository(), { wrapper });

  expect(result.current).toBe(custom);
});

test('sem repositório informado, usa o do app', async () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <RepositoryProvider>{children}</RepositoryProvider>
  );

  const { result } = await renderHook(() => useRepository(), { wrapper });

  expect(result.current).toBe(guardianRepository);
});

test('usar fora do provider falha com mensagem clara', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});

  await expect(renderHook(() => useRepository())).rejects.toThrow(
    'useRepository precisa estar dentro de <RepositoryProvider>',
  );
});
