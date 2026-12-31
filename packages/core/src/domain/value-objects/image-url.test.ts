import { describe, expect, it } from 'vitest';

import { InvalidUrlError } from '../errors/invalid-url-error.ts';
import { ImageUrl } from './image-url.ts';

describe('ImageUrl', () => {
  it.each(['/projects/navi.webp', '/a/b-c/d_1.PNG', 'https://example.com/shot.png'])(
    'accepts %s',
    (value) => {
      expect(ImageUrl.create(` ${value} `).toString()).toBe(value);
    },
  );

  it.each([
    ['a protocol-relative URL', '//evil.example/x.png'],
    ['a parent segment', '/projects/../secret.png'],
    ['a relative path', 'projects/navi.webp'],
    ['an SVG file', '/projects/navi.svg'],
    ['an SVG URL', 'https://example.com/shot.SVG?v=2'],
    ['a path that is not an image', '/projects/navi'],
    ['http', 'http://example.com/x.png'],
    ['javascript', 'javascript:alert(1)'],
    ['data', 'data:image/png;base64,AAAA'],
    ['a blank string', ' '],
    ['a value that is not a string', 7],
    ['a path over the budget', `/${'a'.repeat(2048)}.png`],
  ])('rejects %s', (_, value) => {
    expect(() => ImageUrl.create(value)).toThrow(InvalidUrlError);
  });

  it('keeps the order of a list', () => {
    const urls = ['/b.webp', '/a.webp'];

    expect(ImageUrl.createList(urls).map(String)).toEqual(urls);
    expect(ImageUrl.createList([])).toEqual([]);
  });

  it.each([
    ['something that is not a list', '/a.webp'],
    ['a repeated image', ['/a.webp', ' /a.webp ']],
    ['an invalid image', ['/a.webp', '/b.svg']],
    ['more than eight', Array.from({ length: 9 }, (_, index) => `/${index}.webp`)],
  ])('rejects a list with %s', (_, values) => {
    expect(() => ImageUrl.createList(values)).toThrow(InvalidUrlError);
  });
});
