const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.tsx'] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    filename
  );

const storage = require('@react-native-async-storage/async-storage');
require.cache[require.resolve('@react-native-async-storage/async-storage')] = {
  exports: storage,
};
const { translate, languages } = require('../src/i18n/index.tsx');

test('all eight languages translate the primary printer workflow', () => {
  const keys = [
    'Einstellungen',
    'Deine Drucker',
    'Drucker hinzufügen',
    'Übersicht',
    'Dateien',
    'Verlauf',
    'Live-Kamera',
    'Bauraumbeleuchtung',
    'Temperaturen',
    'Druckgeschwindigkeit',
    'Modelllüfter',
    'Druckoptionen',
    'Automatische Nivellierung',
    'Timelapse aufnehmen',
    'Druck starten',
    'Ansehen',
    'Teilen',
    'Herunterladen',
    'Schließen',
  ];
  assert.equal(translate('de', 'Einstellungen'), 'Einstellungen');
  for (const { code } of languages.filter(item => item.code !== 'de')) {
    for (const key of keys)
      assert.notEqual(translate(code, key), key, `${code}: ${key}`);
  }
});

test('missing secondary translations consistently fall back to English, never German', () => {
  for (const code of ['fr', 'uk', 'ru', 'zh', 'es', 'it']) {
    assert.equal(
      translate(code, 'Der Download enthält keine Videodaten.'),
      'The download contains no video data.'
    );
  }
});
