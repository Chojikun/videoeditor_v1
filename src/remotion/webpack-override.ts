/**
 * Webpack Override for Remotion
 * 
 * Custom webpack configuration for Remotion bundling
 */

import { WebpackOverrideFn } from '@remotion/bundler'

export const webpackOverride: WebpackOverrideFn = (currentConfiguration) => {
  return {
    ...currentConfiguration,
    resolve: {
      ...currentConfiguration.resolve,
      alias: {
        ...currentConfiguration.resolve?.alias,
        // Add any custom aliases here if needed
      },
    },
  }
}

