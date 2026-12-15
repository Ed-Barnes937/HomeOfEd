import { baseConfig } from '@hoe/config/eslint'

import { folderBoundaries } from './eslint.boundaries.js'

export default [...baseConfig, ...folderBoundaries]
