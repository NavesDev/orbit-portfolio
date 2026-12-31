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
});
