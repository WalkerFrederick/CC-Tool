const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const ts = require('typescript');
const React = require('react');
const { create, act } = require('react-test-renderer');
global.IS_REACT_ACT_ENVIRONMENT = true;
require.extensions['.tsx'] = require.extensions['.ts'] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
      },
    }).outputText,
    filename
  );
let resolveRead;
const writes = [];
const original = Module._load;
Module._load = function (name, parent, main) {
  if (name === '@react-native-async-storage/async-storage')
    return {
      getItem: () =>
        new Promise(resolve => {
          resolveRead = resolve;
        }),
      setItem: async (key, value) => {
        writes.push(value);
      },
    };
  if (name === 'react-native')
    return { Text: 'Text', StyleSheet: { create: value => value } };
  if (name === '@expo/vector-icons') return {};
  if (name === '../contexts/ThemeContext')
    return { useTheme: () => ({ colorScheme: 'light' }) };
  return original.call(this, name, parent, main);
};
const {
  LanguageProvider,
  useLanguage,
  tr,
  languages,
} = require('../src/i18n/index.tsx');
const { Text, usePalette } = require('../src/components/StudioUI.tsx');
Module._load = original;

test('mounted screens update for all languages; late hydration cannot undo a user selection', async () => {
  let context, root;
  const filename = '  Einstellungen\n{code}.gcode  ';
  function Screen() {
    usePalette();
    return React.createElement(
      'screen',
      null,
      React.createElement(Text, null, tr('Drucker hinzufügen')),
      React.createElement(Text, null, filename)
    );
  }
  function Controls() {
    context = useLanguage();
    return null;
  }
  await act(async () => {
    root = create(
      React.createElement(
        LanguageProvider,
        null,
        React.createElement(Controls),
        React.createElement(Screen)
      )
    );
  });
  await act(async () => {
    await context.setLanguage('fr');
    resolveRead('de');
  });
  assert.equal(context.language, 'fr');
  for (const { code } of languages) {
    await act(async () => {
      await context.setLanguage(code);
    });
    const texts = root.root.findAllByType('Text');
    assert.equal(texts[0].props.children, tr('Drucker hinzufügen'));
    assert.equal(
      texts[1].props.children,
      filename,
      'user text must be byte-for-byte unchanged'
    );
  }
  await act(async () => {
    await Promise.all([context.setLanguage('ru'), context.setLanguage('zh')]);
  });
  assert.equal(context.language, 'zh');
  assert.deepEqual(writes.slice(-2), ['ru', 'zh']);
  await act(async () => root.unmount());
});
