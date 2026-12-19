import { createContext, useContext, type ReactNode } from 'react';
import { guardianRepository } from './defaultRepository';
import type { GuardianRepository } from './guardianRepository';

const RepositoryContext = createContext<GuardianRepository | null>(null);

type Props = {
  children: ReactNode;
  /** Trocável nos testes, para não depender do JSON. */
  repository?: GuardianRepository;
};

/** Entrega a fonte de dados a quem precisar: a sessão agora, e cada tela por seu hook. */
export function RepositoryProvider({
  children,
  repository = guardianRepository,
}: Props) {
  return (
    <RepositoryContext.Provider value={repository}>
      {children}
    </RepositoryContext.Provider>
  );
}

export function useRepository(): GuardianRepository {
  const value = useContext(RepositoryContext);
  if (!value) {
    throw new Error(
      'useRepository precisa estar dentro de <RepositoryProvider>',
    );
  }
  return value;
}
