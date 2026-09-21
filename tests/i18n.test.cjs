const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.tsx'] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: {
        esModuleInterop: true,
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    filename
  );

require.extensions['.ts'] = require.extensions['.tsx'];
const { translate, languages, dictionaries } = require('../src/i18n/core.ts');
const { setRuntimeLanguage } = require('../src/i18n/core.ts');
const { dateText } = require('../src/utils/sdcp.ts');

test('date formatting is localized even without Android Intl locale data', () => {
  const time = new Date(2026, 8, 20, 13, 5).getTime();
  const expected = {
    de: '20.09.2026, 13:05',
    en: '09/20/2026, 13:05',
    fr: '20/09/2026 13:05',
    uk: '20.09.2026, 13:05',
    ru: '20.09.2026, 13:05',
    zh: '2026年09月20日 13:05',
    es: '20/09/2026, 13:05',
    it: '20/09/2026, 13:05',
  };
  for (const { code } of languages) {
    setRuntimeLanguage(code);
    assert.equal(dateText(time), expected[code]);
    assert.equal(dateText(time / 1000), expected[code]);
    assert.equal(dateText(NaN), translate(code, 'Datum nicht verfügbar'));
  }
  setRuntimeLanguage('de');
});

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

test('every language has every message and the same interpolation placeholders', () => {
  const keys = Object.keys(dictionaries.en).sort();
  const placeholders = text =>
    [...text.matchAll(/\{\w+\}/g)].map(m => m[0]).sort();
  for (const { code } of languages) {
    assert.deepEqual(Object.keys(dictionaries[code]).sort(), keys, code);
    for (const key of keys) {
      assert.ok(dictionaries[code][key].trim(), `${code}: ${key}`);
      assert.deepEqual(
        placeholders(dictionaries[code][key]),
        placeholders(key),
        `${code}: ${key}`
      );
    }
  }
});

test('interpolation preserves names, whitespace and braces without recursively translating them', () => {
  const name = '  Einstellungen\n{code} – 齿轮.gcode  ';
  assert.equal(translate('en', '{name} löschen', { name }), `Delete ${name}`);
  for (const text of [
    'constructor',
    '__proto__',
    'Unknown firmware diagnostic',
  ])
    assert.equal(translate('fr', text), text);
  assert.equal(
    translate('zh', 'Bitte eine ganze Zahl von {min} bis {max} eingeben.', {
      min: 0,
      max: 300,
    }),
    '请输入 0 至 300 之间的整数。'
  );
  assert.equal(
    translate('en', 'Von der Datei\nzum fertigen Druck.'),
    'From file\nto finished print.'
  );
});

test('all literal translation calls and semantic UI labels have catalog entries', () => {
  const path = require('node:path');
  const scan = directory =>
    fs
      .readdirSync(directory, { withFileTypes: true })
      .flatMap(entry =>
        entry.isDirectory()
          ? scan(path.join(directory, entry.name))
          : /\.tsx?$/.test(entry.name)
            ? [path.join(directory, entry.name)]
            : []
      );
  for (const file of scan(path.join(__dirname, '../src')).filter(
    f => !f.includes('/i18n/')
  )) {
    const tree = ts.createSourceFile(
      file,
      fs.readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    );
    function visit(node) {
      if (
        ts.isCallExpression(node) &&
        node.expression.getText(tree) === 'tr' &&
        ts.isStringLiteral(node.arguments[0])
      )
        assert.ok(
          node.arguments[0].text in dictionaries.en,
          `${file}: ${node.arguments[0].text}`
        );
      if (
        ts.isJsxAttribute(node) &&
        [
          'label',
          'title',
          'text',
          'placeholder',
          'accessibilityLabel',
        ].includes(node.name.getText(tree)) &&
        node.initializer &&
        ts.isStringLiteral(node.initializer)
      ) {
        const value = node.initializer.text;
        if (/[a-zA-Zäöü]/.test(value))
          assert.ok(value in dictionaries.en, `${file}: ${value}`);
      }
      ts.forEachChild(node, visit);
    }
    visit(tree);
  }
});
