export interface TileArt {
  tile: () => CanvasImageSource | null
  ready: () => Promise<void>
}

// A background tile from an image, with the drawn tile standing in while it loads or if it fails.
export function tileArt(name: string, url: string, drawn: () => CanvasImageSource | null): TileArt {
  let image: HTMLImageElement | null = null
  let fallback: CanvasImageSource | null | undefined
  let load: Promise<void> | null = null

  const ready = () => {
    load ??=
      typeof Image === 'undefined'
        ? Promise.resolve()
        : decode(url).then(
            (loaded) => {
              image = loaded
            },
            (error: unknown) => console.error(`fleet: the ${name} art failed to load`, error),
          )
    return load
  }

  return {
    ready,
    tile: () => {
      void ready()
      if (image) return image
      if (fallback === undefined) fallback = drawn()
      return fallback
    },
  }
}

async function decode(url: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}
