const engineSurfaceOnly = ['**/engine/**', '!**/engine/index.ts']

/**
 * @param {string[]} files
 * @param {...string[]} groups
 */
function forbid(files, ...groups) {
  return {
    files,
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: groups.map((group) => ({
            group,
            message: 'This import crosses a boundary between boing folders.',
          })),
        },
      ],
    },
  }
}

export const folderBoundaries = [
  forbid(
    ['src/engine/**'],
    ['**/parts', '**/parts/**'],
    ['**/modes', '**/modes/**'],
    ['**/themes', '**/themes/**'],
    ['**/runner', '**/runner/**'],
  ),
  forbid(
    ['src/parts/**', 'src/modes/**'],
    engineSurfaceOnly,
    ['**/themes', '**/themes/**'],
    ['**/runner/onScreen', '**/runner/onScreen/**'],
  ),
]
