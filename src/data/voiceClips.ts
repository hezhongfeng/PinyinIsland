import manifest from './audio.json'

export const clips: Record<string, string[]> = manifest
export const clipUrl = (id: string) => '/audio/' + id + '.m4a'
