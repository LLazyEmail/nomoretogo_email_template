/**
 * @jest-environment jsdom
 */
import mainComponent from '../components/mainComponent';
import bodyComponent from '../components/bodyComponent';
import headComponent from '../components/headComponent';
import SocialPanelComponent from '../components/footer/social';
import footerHTML from '../components/footer/section';

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

const documentParts = {
  head: '<head><title>Weekly menu</title></head>',
  body: '<body><p>Recipes</p></body>',
  footer: '<footer>Contact</footer>',
};

describe('outer email document assembly', () => {
  it('assembles a complete English document with head, body, and footer in order', () => {
    const html = mainComponent(documentParts);
    const doc = parse(html);

    expect(html.startsWith('<!DOCTYPE html')).toBe(true);
    expect(doc.documentElement.lang).toBe('en');
    expect(doc.title).toBe('Weekly menu');
    expect(doc.body.querySelector('p')?.textContent).toBe('Recipes');
    expect(html.indexOf(documentParts.head)).toBeLessThan(
      html.indexOf(documentParts.body)
    );
    expect(html.indexOf(documentParts.body)).toBeLessThan(
      html.indexOf(documentParts.footer)
    );
    expect(html.trim().endsWith('</html>')).toBe(true);
    expect(html.split(documentParts.footer)).toHaveLength(2);
  });

  it.each([null, undefined, false, 0, ''])(
    'rejects missing document parameters: %p',
    (params) => {
      expect(() =>
        mainComponent(params as unknown as typeof documentParts)
      ).toThrow('no Sub Components was passed');
    }
  );

  describe.each(['head', 'body', 'footer'] as const)(
    '%s validation',
    (part) => {
      it.each([undefined, null, '', 0, 42, {}, ['<p>content</p>']])(
        'rejects empty or non-string content: %p',
        (value) => {
          const params = {
            ...documentParts,
            [part]: value,
          } as unknown as typeof documentParts;
          expect(() => mainComponent(params)).toThrow(
            'no ' + part + ' was passed'
          );
        }
      );
    }
  );

  it('reports the first invalid section in document order', () => {
    expect(() => mainComponent({ head: '', body: '', footer: '' })).toThrow(
      'no head was passed'
    );
    expect(() =>
      mainComponent({ ...documentParts, body: '', footer: '' })
    ).toThrow('no body was passed');
  });

  it('does not mutate frozen input or leak content into subsequent documents', () => {
    const first = Object.freeze({ ...documentParts });
    const original = mainComponent(first);
    const second = mainComponent({
      ...documentParts,
      body: '<body>Another newsletter</body>',
    });

    expect(first).toEqual(documentParts);
    expect(second).not.toContain('Recipes');
    expect(second).toContain('Another newsletter');
    expect(mainComponent(first)).toBe(original);
  });

  it('preserves replacement patterns, merge tags, and Unicode content verbatim', () => {
    const content =
      '<p>Щотижневе меню 🍲 $& $1 $$ {$unsubscribe} {{subscriber.name }}</p>';
    const html = mainComponent({
      head: headComponent({ title: 'Меню 🍲 $&' }),
      body: bodyComponent(content),
      footer: '<footer>{$unsubscribe}</footer>',
    });

    expect(html).toContain('<title>Меню 🍲 $&</title>');
    expect(html).toContain(content);
    expect(html).toContain('<footer>{$unsubscribe}</footer>');
  });
});

describe('outer email body and head', () => {
  it('places nested email tables inside the accessible email article', () => {
    const nested =
      '<table id="recipe"><tbody><tr><td>First recipe</td><td>Second recipe</td></tr></tbody></table>';
    const doc = parse(bodyComponent(nested));
    const article = doc.querySelector('[role="article"]');

    expect(article?.getAttribute('aria-roledescription')).toBe('email');
    expect(article?.querySelector('#recipe')?.outerHTML).toBe(nested);
    expect(doc.querySelectorAll('#recipe')).toHaveLength(1);
    expect(doc.body.classList.contains('mlBodyBackground')).toBe(true);
  });

  it('retains the email wrapper and Outlook alternatives for an empty body', () => {
    const html = bodyComponent('');
    const doc = parse(html);

    expect(doc.querySelector('[role="article"]')).not.toBeNull();
    expect(doc.querySelector('table.mainTable')?.getAttribute('width')).toBe(
      '100%'
    );
    expect(doc.querySelector('table.mainTable')?.getAttribute('dir')).toBe(
      'ltr'
    );
    expect(html).toContain('<!--[if mso 16]>');
    expect(html).toContain('<!--[if !mso]>');
    expect(html.indexOf('<!-- Content starts here -->')).toBeLessThan(
      html.indexOf('<!-- Content ends here -->')
    );
  });

  it('renders independent titles while preserving client-specific head metadata', () => {
    const first = headComponent({ title: 'First newsletter' });
    const second = headComponent({ title: 'Second newsletter' });

    expect(first).toContain('<title>First newsletter</title>');
    expect(second).toContain('<title>Second newsletter</title>');
    expect(second).not.toContain('First newsletter');
    expect(first).toContain('content="text/html;charset=UTF-8"');
    expect(first).toContain('name="viewport"');
    expect(first).toContain('content="noindex, nofollow"');
    expect(first).toContain('@media only screen and (max-width: 640px)');
    expect(first.indexOf('<title>')).toBeGreaterThan(
      first.indexOf('name="viewport"')
    );
  });

  it('accepts an intentionally empty head title', () => {
    expect(headComponent({ title: '' })).toContain('<title></title>');
  });
});

describe('outer email footer and social links', () => {
  const socials = [
    {
      href: 'https://example.com/social?utm_source=email&utm_campaign=weekly',
      src: 'https://example.com/icons/first.png',
    },
    {
      href: 'https://example.net/',
      src: 'https://example.com/icons/second.png',
    },
  ];

  function socialDocument(items: typeof socials): Document {
    return parse(
      '<table><tbody><tr>' +
        SocialPanelComponent(items) +
        '</tr></tbody></table>'
    );
  }

  it('returns an empty panel when there are no social links', () => {
    expect(SocialPanelComponent([])).toBe('');
  });

  it('pairs each social destination with its icon and preserves input order', () => {
    const copied = socials.map((social) => Object.freeze({ ...social }));
    const doc = socialDocument(copied);
    const links = Array.from(doc.querySelectorAll('td > a'));

    expect(
      links.map((link) => [
        link.getAttribute('href'),
        link.querySelector('img')?.getAttribute('src'),
        link.getAttribute('target'),
      ])
    ).toEqual(socials.map((social) => [social.href, social.src, '_self']));
    expect(copied).toEqual(socials);
  });

  it('starts a fresh social panel on every render', () => {
    const first = SocialPanelComponent(socials);
    const second = socialDocument(socials.slice(1));

    expect(second.querySelectorAll('a')).toHaveLength(1);
    expect(second.querySelector('a')?.getAttribute('href')).toBe(
      'https://example.net/'
    );
    expect(SocialPanelComponent(socials)).toBe(first);
  });

  const footer = {
    title: 'No More To-Go',
    address: 'Example address',
    socialPanel: '<span id="social-slot">Social links</span>',
    description: 'You subscribed to this newsletter.',
    unsubscribeLink:
      '<a href="https://example.com/unsubscribe">Unsubscribe</a>',
  };

  it.each([
    ['socialPanel', 'no socialPanel was passed'],
    ['address', 'invalid address'],
    ['description', 'invalid description'],
    ['unsubscribeLink', 'invalid unsubscribeLink'],
    ['title', 'invalid title'],
  ] as const)('rejects a footer without %s', (field, message) => {
    expect(() => footerHTML({ ...footer, [field]: '' })).toThrow(message);
  });

  it('keeps footer contact details, social links, and unsubscribe content in order', () => {
    const html = footerHTML({
      ...footer,
      socialPanel: SocialPanelComponent(socials),
    });
    const doc = parse(html);
    const text = doc.body.textContent || '';

    expect(
      doc.querySelector('.mlContentTableFooterDefault')?.getAttribute('width')
    ).toBe('640');
    for (const value of [
      footer.title,
      footer.address,
      footer.description,
      'Unsubscribe',
    ]) {
      expect(text).toContain(value);
    }
    expect(text.indexOf(footer.title)).toBeLessThan(
      text.indexOf(footer.address)
    );
    expect(text.indexOf(footer.address)).toBeLessThan(
      text.indexOf(footer.description)
    );
    expect(text.indexOf(footer.description)).toBeLessThan(
      text.indexOf('Unsubscribe')
    );
    expect(
      doc.querySelector('a[href="https://example.com/unsubscribe"]')
        ?.textContent
    ).toBe('Unsubscribe');
    expect(
      doc.querySelector('img[src="https://example.com/icons/first.png"]')
    ).not.toBeNull();
  });
});
