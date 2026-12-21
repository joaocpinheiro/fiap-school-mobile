/**
 * Configuração web do Firebase (spec 008). **`null`: o app usa o JSON, que é o padrão.**
 *
 * Não edite à mão: `yarn firebase:config <arquivo.json>` preenche e `yarn firebase:config --clear` limpa.
 * Não envie preenchida: um teste barra. Passo a passo no README.
 */
export type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  storageBucket?: string;
  messagingSenderId?: string;
};

export const FIREBASE_CONFIG: FirebaseConfig | null = null;
