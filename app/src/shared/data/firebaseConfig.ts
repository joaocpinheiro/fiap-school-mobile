/**
 * Configuração web do Firebase do projeto (specs 008 e 011). **Preenchida: o app usa o Firebase, que é o
 * padrão.** Não é segredo: vai dentro de todo app com Firebase, e quem protege os dados são as regras.
 *
 * Não edite à mão: `yarn firebase:config <arquivo.json>` preenche e `yarn firebase:config --clear` troca
 * para o JSON (sem internet). Não envie a versão com `null`: um teste barra. Passo a passo no README.
 */
export type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  storageBucket?: string;
  messagingSenderId?: string;
};

export const FIREBASE_CONFIG: FirebaseConfig | null = {
  apiKey: 'AIzaSyDAQw0E_TMe8plqjhXMDRS4s17dCdoRf90',
  authDomain: 'fiap-school-40c40.firebaseapp.com',
  projectId: 'fiap-school-40c40',
  appId: '1:377410854037:web:e448f24e64b2d68c350f9c',
  storageBucket: 'fiap-school-40c40.firebasestorage.app',
  messagingSenderId: '377410854037',
};
