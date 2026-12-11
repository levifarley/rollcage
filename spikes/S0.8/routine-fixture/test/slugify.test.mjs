import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../src/slugify.mjs';

test('lowercases and joins words with single dashes', () => assert.equal(slugify('Hello  World'), 'hello-world'));
test('drops punctuation', () => assert.equal(slugify('Ready, set: go!'), 'ready-set-go'));
test('trims leading and trailing dashes', () => assert.equal(slugify('  -Edge case-  '), 'edge-case'));
