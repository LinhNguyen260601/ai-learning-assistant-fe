import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

const PALETTE =
  'gray|slate|blue|green|red|yellow|orange|purple|pink|emerald|teal|indigo'

// Each of these means a file styles around the theme instead of using it
const RULES: Record<string, RegExp> = {
  'a class forced with !':
    /["'`\s](?:!\[?[a-z][\w-]*-|[a-z][\w:./[\]()-]*!(?=["'`\s]))/,
  'an antd class name': /(?:\.|["'`\s])ant-(?!design)[a-z]/,
  'an antd CSS variable': /--ant-/,
  'a shadow': /\bshadow-(?!none)|\bshadow(?=["'`\s])/,
  'a gradient': /gradient/,
  'all caps': /\buppercase\b|toUpperCase\(\)/,
  'a colour outside the design': new RegExp(
    `-(?:${PALETTE})-\\d{2,3}\\b|-\\[#[0-9a-f]+\\]`,
  ),
}

const ALLOWED = [
  // A single initial in the avatar, not an all-caps label
  'user?.username[0]?.toUpperCase()',
]

const files = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.tsx$|styles\.css$/.test(file))
  .filter((file) => !/\.test\.tsx$/.test(file) && !file.startsWith('test/'))
  .map((file) => join('src', file))

it('catches what it looks for', () => {
  const matches = (name: string, line: string) => RULES[name].test(line)
  expect(matches('a class forced with !', 'className="mb-2! p-4"')).toBe(true)
  expect(matches('a class forced with !', "'text-(--x)!'")).toBe(true)
  expect(matches('a class forced with !', 'if (!data) return')).toBe(false)
  expect(matches('a shadow', 'className="p-4 shadow-md"')).toBe(true)
  expect(matches('a colour outside the design', 'text-gray-500')).toBe(true)
  expect(matches('an antd class name', '.ant-menu-item {')).toBe(true)
  expect(files.length).toBeGreaterThan(50)
})

it('styles everything through the theme', () => {
  const problems = files.flatMap((file) =>
    readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((line, index) =>
        ALLOWED.some((allowed) => line.includes(allowed))
          ? []
          : Object.entries(RULES)
              .filter(([, rule]) => rule.test(line))
              .map(([name]) => `${file}:${index + 1} uses ${name}`),
      ),
  )
  expect(problems).toEqual([])
})
