<template>
  <div class="container relative w-full h-full">
    <div ref="containerRef" class="w-full h-full"></div>
  </div>
</template>

<script setup lang="ts">
import * as PIXI from "pixi.js";

let app: PIXI.Application;
let GAME_CONTAINER: PIXI.Container;
let onResize: () => void;
let assets: Awaited<ReturnType<typeof loadGameAssets>>;
let cleanupEvents: (() => void)[] = [];
const GAME_WIDTH = 2280;
const GAME_HEIGHT = 1020;
const containerRef = ref<HTMLDivElement | null>(null);
const showRotatePrompt = ref(false);
const { checkOrientation } = createOrientationHandler(showRotatePrompt);
const router = useRouter();

async function createTopLeftButton() {
  const topLeftBtnContainer = new PIXI.Container();

  const leftBtn = assets.button["setting_btn.png"];
  if (!leftBtn) {
    console.error(
      "Menu button texture missing. Available:",
      Object.keys(assets.button)
    );
    return;
  }

  const sprite = new PIXI.Sprite(leftBtn);
  sprite.anchor.set(0.5);
  sprite.position.set(200, 50);
  sprite.scale.set(0.3);

  sprite.eventMode = "static";
  sprite.cursor = "pointer";

  sprite.on("pointerover", () => sprite.scale.set(0.1));
  sprite.on("pointerout", () => sprite.scale.set(0.1));

  topLeftBtnContainer.addChild(sprite); // ✅ REQUIRED
  GAME_CONTAINER.addChild(topLeftBtnContainer);
}

async function coin() {
  const topLeftBtnContainer = new PIXI.Container();

  const leftBtn = assets.coin["coin4.svg"];
  if (!leftBtn) {
    console.error(
      "Menu button texture missing. Available:",
      Object.keys(assets.coin)
    );
    return;
  }

  const sprite = new PIXI.Sprite(leftBtn);
  sprite.anchor.set(0.5);
  sprite.position.set(500, 50);
  sprite.scale.set(0.3);

  sprite.eventMode = "static";
  sprite.cursor = "pointer";

  sprite.on("pointerover", () => sprite.scale.set(0.1));
  sprite.on("pointerout", () => sprite.scale.set(0.1));

  topLeftBtnContainer.addChild(sprite); // ✅ REQUIRED
  GAME_CONTAINER.addChild(topLeftBtnContainer);
}

function createTextLabel() {
  const text = new PIXI.Text({
    text: "ADD",
    style: {
      fontFamily: "Arial",
      fontSize: 48,
      fontWeight: "bold",
      fill: "#ffffff",
      stroke: { color: "#000000", width: 4 },
      dropShadow: {
        color: "#000000",
        blur: 4,
        distance: 2,
        alpha: 0.6,
      },
    },
  });

  text.anchor.set(0.5);
  text.position.set(200, 120);

  GAME_CONTAINER.addChild(text);
}

function createClockIcon() {
  const clockSprite = new PIXI.Sprite(assets.clock)

  clockSprite.anchor.set(0.5)
  clockSprite.position.set(310, 60) // adjust as needed
  clockSprite.scale.set(3)

  clockSprite.eventMode = 'static'
  clockSprite.cursor = 'pointer'

  clockSprite.on('pointertap', () => {
    console.log('Clock clicked')
  })

  

  GAME_CONTAINER.addChild(clockSprite)
}


// CREATE SCENE
async function createTheScene() {
  createBackground({
    container: GAME_CONTAINER,
    texture: assets.background,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  });
  createTopLeftButton();
  createTextLabel();
  createClockIcon();
  coin();
}

// CLEANUP
function cleanup() {
  window.removeEventListener("resize", onResize);
  cleanupPixiApp(app, cleanupEvents);
  cleanupEvents = [];
}

// MAIN
async function MainContainer() {
  try {
    checkOrientation();
    const pixi = await createPixiApp({
      container: containerRef.value!,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
    });
    app = pixi.app;
    GAME_CONTAINER = pixi.GAME_CONTAINER;
    onResize = pixi.onResize;
    assets = await loadGameAssets();
    await createTheScene();
    GAME_CONTAINER.visible = true;
    cleanupEvents = setupEvents(onResize, checkOrientation);
  } catch (e) {
    console.error(e);
  }
}

onMounted(MainContainer);
onBeforeUnmount(cleanup);
</script>
