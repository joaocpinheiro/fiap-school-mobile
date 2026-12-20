const { readFileSync } = require('fs');
const { join } = require('path');

const manifest = readFileSync(
  join(__dirname, '../android/app/src/main/AndroidManifest.xml'),
  'utf8',
);

// Com o verificador ligado, o app fechava sozinho na abertura. O motivo está no manifesto.
test('o verificador de memória do Android 14 fica desligado', () => {
  expect(manifest).toContain('android:gwpAsanMode="never"');
});
