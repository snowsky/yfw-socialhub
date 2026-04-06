const PUBLIC_USAGE_MESSAGE_TYPE = 'plugin-public-usage'
const PLUGIN_ID = 'socialhub'

function isEmbeddedPublicPlugin(): boolean {
  if (typeof window === 'undefined') {
    return false
  }

  return window.parent !== window
}

export function recordPublicUsage(endpointKey: string, quantity = 1): void {
  if (!isEmbeddedPublicPlugin()) {
    return
  }

  window.parent.postMessage(
    {
      type: PUBLIC_USAGE_MESSAGE_TYPE,
      pluginId: PLUGIN_ID,
      endpointKey,
      quantity,
    },
    '*',
  )
}
