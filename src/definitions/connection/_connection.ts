// TYPES
export const ConnectionKey = 'CONNECTION'
export type ConnectionKeyDefinition = typeof ConnectionKey
export const ConnectionChannelKeys = ['private-1', 'private-2', 'private-3', 'private-4'] as const
// create a type union of 'connection channel keys' dynamically using the array above
export type ConnectionChannelKeyDefinition = (typeof ConnectionChannelKeys)[number]
