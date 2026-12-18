import { type Theme, toyBox } from '../themes/index.ts'

export const TEST_THEME: Theme = {
  ...toyBox,
  name: 'test',
  furniture: {
    page: '#203040',
    face: '#405060',
    ink: '#f0e0d0',
    shelf: '#607080',
    outline: '1vmin',
    corner: '0vmin',
    lift: '0vmin',
    iconPlate: '#102030',
  },
}
