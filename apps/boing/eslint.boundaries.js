const crossesBoundary = 'This import crosses a boundary between boing folders.'

const crossing = [
  ['**/parts', '**/parts/**'],
  ['**/modes', '**/modes/**'],
  ['**/themes', '**/themes/**'],
  ['**/runner', '**/runner/**'],
  ['**/engine/**', '!**/engine/index.ts'],
  ['**/runner/onScreen', '**/runner/onScreen/**'],
].map((group) => ({ group, message: crossesBoundary }))

const [toParts, toModes, toThemes, toRunner, toEngineInsides, toOnScreenRunner] = crossing

const singleThreadedBox2D = {
  regex: '^box2d3-wasm(?!/compat$)',
  message: 'The engine uses only the single-threaded Box2D build, box2d3-wasm/compat.',
}

const box2dStaysInTheEngine = {
  regex: '^box2d3-wasm',
  message: 'Only the engine touches Box2D.',
}

const calibrationImportsOnlyBox2D = {
  regex: '^(?!box2d3-wasm/compat$)',
  message:
    'The calibration workload imports only box2d3-wasm/compat, so boing cannot change its speed.',
}

const loosenedMaths = [
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'atan2',
  'sinh',
  'cosh',
  'tanh',
  'asinh',
  'acosh',
  'atanh',
  'exp',
  'expm1',
  'log',
  'log1p',
  'log2',
  'log10',
  'pow',
  'cbrt',
  'hypot',
].map((property) => ({
  object: 'Math',
  property,
  message: 'Browsers may round this differently; use exact arithmetic or Box2D maths.',
}))

const clocks = [
  'Date',
  'performance',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'setTimeout',
  'setInterval',
  'crypto',
].map((name) => ({ name, message: 'Only the runner reads time or chance.' }))

const clocksThroughTheGlobal = ['window', 'globalThis', 'self'].flatMap((object) =>
  clocks.map(({ name, message }) => ({ object, property: name, message })),
)

const nothingThroughTheGlobal = {
  selector: 'MemberExpression[object.name=/^(globalThis|window|self)$/]',
  message: 'Reach nothing through the global object.',
}

export const folderBoundaries = [
  {
    files: ['src/engine/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [toParts, toModes, toThemes, toRunner, singleThreadedBox2D] },
      ],
    },
  },
  {
    files: ['src/parts/**', 'src/modes/**', 'src/maps/**', 'src/sound/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [toEngineInsides, toThemes, toOnScreenRunner, box2dStaysInTheEngine] },
      ],
    },
  },
  {
    files: ['src/crossBrowser/calibration*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [calibrationImportsOnlyBox2D] }],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ImportExpression',
          message: 'A dynamic import() can reach boing unseen; import statically.',
        },
        nothingThroughTheGlobal,
      ],
    },
  },
  {
    files: ['src/themes/**'],
    rules: {
      'no-restricted-globals': ['error', ...clocks],
      'no-restricted-properties': ['error', ...clocksThroughTheGlobal],
    },
  },
  {
    files: ['src/engine/**', 'src/parts/**', 'src/modes/**'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use the engine’s seeded generator.' },
        ...loosenedMaths,
      ],
      'no-restricted-globals': ['error', ...clocks],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ImportExpression',
          message: 'A dynamic import() can cross a folder boundary unseen; import statically.',
        },
        {
          selector: "BinaryExpression[operator='**'], AssignmentExpression[operator='**=']",
          message: 'Browsers may round ** differently; multiply instead.',
        },
        nothingThroughTheGlobal,
      ],
    },
  },
]
