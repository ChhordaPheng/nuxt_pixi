// pixiUtils.ts
import * as PIXI from "pixi.js";

/**
 * Load and create a sprite from an image path
 */
export const loadSprite = async (
    path: string,
    options?: {
        x?: number;
        y?: number;
        width?: number;
        height?: number;
        anchor?: { x: number; y: number } | number;
        scale?: number;
    }
): Promise<PIXI.Sprite> => {
    const texture = await PIXI.Assets.load(path);
    const sprite = new PIXI.Sprite(texture);

    if (options) {
        if (options.x !== undefined) sprite.x = options.x;
        if (options.y !== undefined) sprite.y = options.y;

        if (options.anchor !== undefined) {
            if (typeof options.anchor === "number") {
                sprite.anchor.set(options.anchor);
            } else {
                sprite.anchor.set(options.anchor.x, options.anchor.y);
            }
        }

        if (options.scale !== undefined) {
            sprite.scale.set(options.scale);
        } else if (options.width !== undefined) {
            const scale = options.width / sprite.width;
            sprite.scale.set(scale);
            if (options.height !== undefined) {
                sprite.height = options.height;
            }
        }
    }

    return sprite;
};

/**
 * Create a text with optional gradient
 */
export const createText = (
    text: string,
    options?: {
        fontSize?: number;
        fill?: string | PIXI.FillGradient;
        fontWeight?: PIXI.TextStyleFontWeight;
        anchor?: { x: number; y: number } | number;
        x?: number;
        y?: number;
        dropShadow?: any;
    }
): PIXI.Text => {
    const textSprite = new PIXI.Text(text, {
        fontSize: options?.fontSize || 16,
        fill: options?.fill || "#FFFFFF",
        fontWeight: options?.fontWeight || "normal",
        dropShadow: options?.dropShadow,
    });

    if (options?.anchor !== undefined) {
        if (typeof options.anchor === "number") {
            textSprite.anchor.set(options.anchor);
        } else {
            textSprite.anchor.set(options.anchor.x, options.anchor.y);
        }
    }

    if (options?.x !== undefined) textSprite.x = options.x;
    if (options?.y !== undefined) textSprite.y = options.y;

    return textSprite;
};

/**
 * Create a gradient fill
 */
export const createGradient = (
    colorStops: { offset: number; color: string }[]
): PIXI.FillGradient => {
    const gradient = new PIXI.FillGradient(0, 0, 0, 1);
    colorStops.forEach((stop) => {
        gradient.addColorStop(stop.offset, stop.color);
    });
    return gradient;
};

/**
 * Create a container with background and centered text
 */
export const createTextWithBackground = async (config: {
    text: string;
    bgPath: string;
    textOptions?: Parameters<typeof createText>[1];
    bgSize?: number;
    padding?: { x: number; y: number };
    position?: { x: number; y: number };
}): Promise<PIXI.Container> => {
    const container = new PIXI.Container();

    const {
        text,
        bgPath,
        textOptions = {},
        bgSize,
        padding = { x: 10, y: 5 },
        position,
    } = config;

    // Load background
    const bg = await loadSprite(bgPath, {
        anchor: 0.5,
        ...(bgSize && { width: bgSize }),
    });

    // Create text
    const textSprite = createText(text, {
        ...textOptions,
        anchor: 0.5,
    });

    // Adjust background size to fit text with padding
    bg.width = textSprite.width + padding.x * 2;
    bg.height = textSprite.height + padding.y * 2;

    // Position text at center of background
    textSprite.x = bg.x;
    textSprite.y = bg.y;

    container.addChild(bg);
    container.addChild(textSprite);

    if (position) {
        container.x = position.x;
        container.y = position.y;
    }

    return container;
};

/**
 * Create a button with icon
 */
export const createIconButton = async (config: {
    bgPath: string;
    iconPath: string;
    position?: { x: number; y: number };
    onClick?: () => void;
}): Promise<PIXI.Container> => {
    const container = new PIXI.Container();
    const { bgPath, iconPath, position, onClick } = config;

    const bg = await loadSprite(bgPath, { x: 0, y: 0 });
    const icon = await loadSprite(iconPath);

    // Center icon in background
    icon.x = (bg.width - icon.width) / 2;
    icon.y = (bg.height - icon.height) / 2;

    container.addChild(bg);
    container.addChild(icon);

    if (position) {
        container.x = position.x;
        container.y = position.y;
    }

    if (onClick) {
        container.eventMode = "static";
        container.cursor = "pointer";
        container.on("pointerdown", onClick);
    }

    return container;
};

/**
 * Center a container horizontally on screen
 */
export const centerHorizontally = (
    container: PIXI.Container,
    screenWidth: number
) => {
    container.x = screenWidth / 2 - container.width / 2;
};

/**
 * Center a container vertically on screen
 */
export const centerVertically = (
    container: PIXI.Container,
    screenHeight: number
) => {
    container.y = screenHeight / 2 - container.height / 2;
};

/**
 * Create a responsive background that fills the screen
 */
export const createResponsiveBackground = async (
    app: PIXI.Application,
    imagePath: string,
    zIndex: number = 0
): Promise<PIXI.Sprite> => {
    const bg = await loadSprite(imagePath);
    bg.width = app.screen.width;
    bg.height = app.screen.height;
    bg.zIndex = zIndex;

    window.addEventListener("resize", () => {
        bg.width = app.screen.width;
        bg.height = app.screen.height;
    });

    return bg;
};

interface BackgroundOptions {
  container: PIXI.Container
  texture: PIXI.Texture
  width: number
  height: number
}

export function createBackground({ container, texture, width, height }: BackgroundOptions) {
  const bg = new PIXI.Sprite(texture)
  bg.width = width
  bg.height = height
  bg.x = 0
  bg.y = 0

  container.addChildAt(bg, 0)

  return bg
}

interface PixiAppOptions {
  container: HTMLElement
  width: number
  height: number
  backgroundColor?: number
}

export async function createPixiApp({
  container,
  width,
  height,
  backgroundColor,
}: PixiAppOptions) {
  const app = new PIXI.Application()

  await app.init({
    width,
    height,
    backgroundColor,
    resizeTo: window,
    antialias: true,
    autoDensity: true,
    resolution: window.devicePixelRatio,
  })

  container.appendChild(app.canvas)

  const GAME_CONTAINER = new PIXI.Container()
  const LOADING_CONTAINER = new PIXI.Container()

  app.stage.addChild(LOADING_CONTAINER)
  app.stage.addChild(GAME_CONTAINER)

  GAME_CONTAINER.visible = false

  const onResize = createResizeHandler(GAME_CONTAINER, width, height)
  onResize()
  window.addEventListener('resize', onResize)

  return {
    app,
    GAME_CONTAINER,
    LOADING_CONTAINER,
    onResize,
  }
}

export interface GameAssets {
  background: PIXI.Texture
  button: Record<string, PIXI.Texture>
}

let cachedAssets: GameAssets | null = null

export interface GameAssets {
  background: PIXI.Texture
  clock: PIXI.Texture
  button: Record<string, PIXI.Texture>
  coin: Record<string, PIXI.Texture>
  
}


export async function loadGameAssets(): Promise<GameAssets> {
  if (cachedAssets) return cachedAssets

  const background = await PIXI.Assets.load(
    '/images/backgrounds/main-bg.png'
  ) as PIXI.Texture

  const clock = await PIXI.Assets.load(
    '/images/icons/clock.png'
  ) as PIXI.Texture

  const sheet = await PIXI.Assets.load(
    '/images/buttons/button.json'
  ) as PIXI.Spritesheet

  const coins = await PIXI.Assets.load(
    '/images/coins/coins.json'
  ) as PIXI.Spritesheet


  cachedAssets = {
    background,
    clock,
    button: sheet.textures, 
    coin: coins.textures,
  }

  return cachedAssets
}



// CHECK DEVICE
export const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

// CHECK LANDSCAPE
export const isLandscape = () => {
  return window.innerWidth > window.innerHeight
}

// CREATE ORIENTATION HANDLER
export const createOrientationHandler = (
  showRotatePromptRef: { value: boolean },
  onLandscape: () => void = () => {},
  onPortrait: () => void = () => {},
) => {
  let currentOrientation = ''

  const checkOrientation = () => {
    if (isMobileDevice()) {
      const newOrientation = isLandscape() ? 'landscape' : 'portrait'

      if (currentOrientation && currentOrientation !== newOrientation) {
        window.location.reload()
        return
      }
      if (!currentOrientation) {
        currentOrientation = newOrientation
      }

      if (isLandscape()) {
        showRotatePromptRef.value = false
        try {
          if ('orientation' in screen && 'lock' in (screen.orientation as any)) {
            ;(screen.orientation as any).lock('landscape').catch(() => {})
          }
        } catch (_) {}

        onLandscape()
      } else {
        showRotatePromptRef.value = true
        onPortrait()
      }
    } else {
      showRotatePromptRef.value = false
      onLandscape()
    }
  }

  return { checkOrientation }
}

// CLEAN UP PIXI APP
export function cleanupPixiApp(app: PIXI.Application | null, removeEvents: (() => void)[] = []) {
  removeEvents.forEach((fn) => fn())
  if (app) {
    app.destroy(true, { children: true })
  }
}

// CREATE RESIZE HANDLER
export function createResizeHandler(
  gameContainer: PIXI.Container,
  gameWidth: number,
  gameHeight: number,
) {
  return function onResize() {
    const w = window.innerWidth
    const h = window.innerHeight
    const scaleX = w / gameWidth
    const scaleY = h / gameHeight
    const scale = Math.min(scaleX, scaleY)
    gameContainer.scale.set(scale)
    gameContainer.x = (w - gameWidth * scale) / 2
    gameContainer.y = (h - gameHeight * scale) / 2
  }
}

// SETUP EVENTS
export function setupEvents(onResize: () => void, checkOrientation: () => void): (() => void)[] {
  const cleanupEvents: (() => void)[] = []

  const resizeHandler = () => onResize()
  window.addEventListener('resize', resizeHandler)

  const orientationHandler = () => checkOrientation()
  window.addEventListener('orientationchange', orientationHandler)

  cleanupEvents.push(() => window.removeEventListener('resize', resizeHandler))
  cleanupEvents.push(() => window.removeEventListener('orientationchange', orientationHandler))

  return cleanupEvents
}