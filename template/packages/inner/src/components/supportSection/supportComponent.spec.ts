// stringify-attributes is ESM-only. Convert the installed implementation to
// CommonJS for Jest so this test uses the actual rendering components.
jest.mock('stringify-attributes', () => {
  const fs = jest.requireActual('fs') as typeof import('fs');
  const path = jest.requireActual('path') as typeof import('path');
  const vm = jest.requireActual('vm') as typeof import('vm');
  const ts = jest.requireActual('typescript') as typeof import('typescript');

  function load(file: string, loadModule: (name: string) => unknown) {
    const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2017,
      },
    });
    const loaded = { exports: {} };
    vm.runInThisContext(
      '(function (module, exports, require) {' + outputText + '\n})'
    )(loaded, loaded.exports, loadModule);
    return loaded.exports;
  }

  const workspaceRoot = path.resolve(__dirname, '../../../../..');
  return load(
    path.join(workspaceRoot, 'node_modules/stringify-attributes/index.js'),
    (name) => jest.requireActual(name)
  );
});

// Use the current workspace components. The published html-typography-tags
// package runs example rendering code when its entry point is imported.
jest.mock('html-typography-tags', () => ({
  strongComponent: jest.requireActual(
    '../../../../html-typography-tags/src/components/strong'
  ).default,
  linkComponent: jest.requireActual(
    '../../../../html-typography-tags/src/components/link'
  ).default,
}));

import supportComponent from './supportComponent';

const params = {
  topTitle: 'Facebook members',
  topLinkHref: 'https://example.com/group',
  topLinkId: 'group',
  topLinkText: 'Join the group',
  bottomTitle: 'Contact support',
  bottomLinkHref: 'https://example.com/contact',
  bottomLinkId: 'contact',
  bottomLinkText: 'Contact page',
  bottomTextContact: 'Email us',
};

describe('supportComponent titles', () => {
  it('renders both titles inside strong elements', () => {
    const html = supportComponent(params);

    expect(html).toMatch(/<h4><strong\s*>Facebook members<\/strong><br><\/h4>/);
    expect(html).toMatch(/<h4><strong\s*>Contact support<\/strong><br><\/h4>/);

    const headings = html.match(/<h4>[\s\S]*?<\/h4>/g) || [];
    expect(headings).toHaveLength(2);
    for (const heading of headings) {
      expect(heading).not.toMatch(/undefined|\[object Object\]/);
    }
  });

  it('rejects an empty title', () => {
    expect(() => supportComponent({ ...params, topTitle: '' })).toThrow(
      'title'
    );
  });
});
