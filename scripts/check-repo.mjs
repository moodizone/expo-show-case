// The repository checking itself: docs that point at things that moved, and rules that nothing else can
// check. Part of `bun run test`. The rules and their IDs are in docs/.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const exists = (path) => existsSync(join(root, path));
const read = (path) => readFileSync(join(root, path), 'utf8');

// also files that are new and not committed yet
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
  cwd: root,
  encoding: 'utf8',
})
  .split('\n')
  .filter((path) => path && exists(path));

/** Fails with the whole list, so that everything can be fixed at once. */
const none = (problems, message) => assert.deepEqual(problems, [], message);

const withoutCode = (text) => text.replace(/^ *```[\s\S]*?^ *```/gm, '');
const markdown = files.filter((path) => path.endsWith('.md'));

/** The links to other files in this repository. */
const links = (path) =>
  [...withoutCode(read(path)).matchAll(/\]\(([^)\s]+)\)/g)]
    .map(([, target]) => target)
    .filter((target) => !/^(https?|mailto):/.test(target))
    .map((target) => {
      const [file, heading] = target.split('#');
      return { target, heading, to: file ? normalize(join(dirname(path), file)) : path };
    });

/** The `#names` GitHub gives to the headings of a page. */
const headings = (path) =>
  [...withoutCode(read(path)).matchAll(/^#+ +(.+)$/gm)].map(([, heading]) =>
    heading
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .replace(/\s/g, '-'),
  );

describe('docs', () => {
  test('link only to files and headings that exist', () => {
    const broken = markdown.flatMap((path) =>
      links(path)
        .filter(
          ({ to, heading }) =>
            !exists(to) || (heading && to.endsWith('.md') && !headings(to).includes(heading)),
        )
        .map(({ target }) => `${path}: ${target}`),
    );
    none(broken, 'broken links');
  });

  test('name only files and scripts that exist', () => {
    const scripts = Object.keys(JSON.parse(read('package.json')).scripts);
    const wrong = markdown.flatMap((path) => [
      ...[...withoutCode(read(path)).matchAll(/`((?:src|assets|scripts|docs)\/[^`\s]*)`/g)]
        .map(([, name]) => name)
        // `…` and `<name>` describe a form, not a file
        .filter((name) => !/[…<>*{]/.test(name) && !exists(name))
        .map((name) => `${path}: ${name}`),
      ...[...read(path).matchAll(/\bbun run (?!-)([a-z:-]+)/g)]
        .filter(([, name]) => !scripts.includes(name))
        .map(([command]) => `${path}: ${command}`),
    ]);
    none(wrong, 'names of things that do not exist');
  });

  test('can all be reached from AGENTS.md', () => {
    const reached = new Set(['AGENTS.md']);
    for (const path of reached) {
      for (const { to } of links(path)) if (to.endsWith('.md') && exists(to)) reached.add(to);
    }
    none(
      markdown.filter((path) => path.startsWith('docs/') && !reached.has(path)),
      'pages nobody can find',
    );
  });

  test('have rules with their own ID and a check that exists', () => {
    const known = /^(tsc|repo check|test|review)( \([^)]*\))?$/;
    const seen = new Set();
    const wrong = [];
    for (const path of markdown) {
      for (const [, id, checks] of read(path).matchAll(
        /^\| ([A-Z]+-\d+) +\|.*\| ([^|]+?) +\|$/gm,
      )) {
        if (seen.has(id)) wrong.push(`${id} is used twice`);
        seen.add(id);
        for (const check of checks.split(' · ')) {
          if (!known.test(check)) wrong.push(`${id}: no such check as "${check}"`);
        }
      }
    }
    assert.ok(seen.size > 0, 'found no rules');
    for (const path of markdown) {
      for (const [id] of withoutCode(read(path)).matchAll(/\b(?:ARC|DATA|TEST|REL)-\d+\b/g)) {
        if (!seen.has(id)) wrong.push(`${path}: there is no rule ${id}`);
      }
    }
    none(wrong, 'rules');
  });
});

describe('code', () => {
  test('ARC-03: every screen is in the list of screens', () => {
    const listed = [...read('src/app/screens.tsx').matchAll(/, '(\/[^']*)'\]/g)].map(
      ([, to]) => to,
    );
    assert.ok(listed.length > 0);
    const missing = files
      .filter((path) => /^src\/app\/.+\.tsx$/.test(path))
      .map((path) => path.replace(/^src\/app(.*)\.tsx$/, '$1').replace(/\/index$/, '') || '/')
      // layouts, the page for unknown addresses, and the list itself
      .filter((route) => !/\/[_+]/.test(route) && route !== '/screens')
      .filter((route) => {
        const pattern = new RegExp(`^${route.replace(/\[\w+\]/g, '[^/]+')}$`);
        return !listed.some((to) => pattern.test(to));
      });
    none(missing);
  });

  test('ARC-05: class names have no left or right', () => {
    const sided = [
      /(?<![\w-])-?(?:p[lr]|m[lr]|left|right|translate-x)-(?:\[|\d|px|full|auto)/,
      /(?<![\w-])(?:border-[lr]|rounded-(?:[lr]|[tb][lr]))\b/,
      // Android's text inputs need this one, see the rule
      /(?<!android:rtl:|[\w-])text-(?:left|right)\b/,
    ];
    const wrong = files
      .filter((path) => /^src\/.+\.tsx$/.test(path))
      .flatMap((path) =>
        read(path)
          .split('\n')
          .flatMap((line, i) =>
            sided.some((pattern) => pattern.test(line)) ? [`${path}:${i + 1} ${line.trim()}`] : [],
          ),
      );
    none(wrong);
  });

  test('DATA-01: only the database uses the storage', () => {
    none(
      files.filter(
        (path) =>
          /^src\/.+\.tsx?$/.test(path) &&
          !path.startsWith('src/__tests__/') &&
          path !== 'src/db/database.ts' &&
          /from '(?:\.|@\/db)\/storage'|localStorage\./.test(read(path)) &&
          !/^src\/db\/storage(\.web)?\.ts$/.test(path),
      ),
    );
  });
});
