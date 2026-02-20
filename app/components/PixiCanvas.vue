<script setup lang="ts">
import * as PIXI from "pixi.js";

const pixiContainer = ref<HTMLDivElement | null>(null);
let app: PIXI.Application;

const containers = {
  burger: null as PIXI.Container | null,
  map: null as PIXI.Container | null,
  profile: null as PIXI.Container | null,
  name: null as PIXI.Container | null,
  balance: null as PIXI.Container | null,
  clock: null as PIXI.Container | null,
};

const mainBackground = async () => {
  const bg = await createResponsiveBackground(
    app,
    "/images/backgrounds/main-bg.png",
    0
  );
  app.stage.addChild(bg);
};

const burgerBtn = async () => {
  containers.burger = await createIconButton({
    bgPath: "/images/backgrounds/bg-btn.png",
    iconPath: "/images/icons/burger-icon.png",
    position: { x: 10, y: 10 },
    onClick: () => console.log("Burger clicked!"),
  });

  containers.burger.zIndex = 1;
  app.stage.addChild(containers.burger);
};

const mapBtn = async () => {
  containers.map = await createIconButton({
    bgPath: "/images/backgrounds/bg-btn.png",
    iconPath: "/images/icons/map.png",
  });

  const bg = containers.map.children[0] as PIXI.Sprite;
  containers.map.x = app.screen.width - bg.width - 10;
  containers.map.y = 10;
  containers.map.zIndex = 1;

  app.stage.addChild(containers.map);

  window.addEventListener("resize", () => {
    containers.map!.x = app.screen.width - bg.width - 10;
  });
};

const profile = async () => {
  const profileSprite = await loadSprite("/images/profiles/profile.png", {
    x: 250,
    y: 10,
    width: 70,
  });

  containers.profile = new PIXI.Container();
  containers.profile.addChild(profileSprite);
  app.stage.addChild(containers.profile);

  containers.name = await createTextWithBackground({
    text: "Lalala",
    bgPath: "/images/backgrounds/bg-name.png",
    textOptions: {
      fontSize: 13,
      fill: "#FFFFFF",
    },
    padding: { x: 10, y: 5 },
    position: {
      x: profileSprite.x + profileSprite.width / 2,
      y: profileSprite.y + profileSprite.height - 10,
    },
  });

  app.stage.addChild(containers.name);

  const gradient = createGradient([
    { offset: 0.2, color: "#FFF2A4" },
    { offset: 0.45, color: "#DA9B12" },
    { offset: 0.75, color: "#FAE588" },
    { offset: 1.0, color: "#C59326" },
  ]);

  containers.balance = await createTextWithBackground({
    text: "174,900 $",
    bgPath: "/images/backgrounds/bg-balance.png",
    textOptions: {
      fontSize: 13,
      fill: gradient,
      fontWeight: "bold",
      dropShadow: {
        color: "#493200",
        blur: 0.5,
        distance: 0.4,
        alpha: 1,
        angle: 45,
      },
    },
    padding: { x: 15, y: 8 },
    position: {
      x: profileSprite.x + profileSprite.width / 2,
      y: profileSprite.y + profileSprite.height + 10,
    },
  });

  app.stage.addChild(containers.balance);

  const getProfileSize = () => {
    const screenWidth = app.screen.width;
    return Math.min(120, Math.max(60, screenWidth * 0.12));
  };

  window.addEventListener("resize", () => {
    const size = getProfileSize();
    const scale = size / profileSprite.texture.width;
    profileSprite.scale.set(scale);

    const nameText = containers.name!.children[1] as PIXI.Text;
    nameText.style.fontSize = size * 0.18;

    const nameBg = containers.name!.children[0] as PIXI.Sprite;
    nameBg.width = nameText.width + 30;
    nameBg.height = nameText.height + 10;

    containers.name!.x = profileSprite.x + profileSprite.width / 2;
    containers.name!.y = profileSprite.y + profileSprite.height + 10;
  });
};

const clock = async () => {
  containers.clock = new PIXI.Container();
  containers.clock.zIndex = 1;

  const clockSprite = await loadSprite("/images/icons/clock.png", {
    anchor: 0.5,
    width: 70,
  });

  const text = createText("30", {
    fontSize: 25,
    fill: "#256066",
    fontWeight: "bold",
    anchor: 0.5,
  });

  containers.clock.addChild(clockSprite);
  containers.clock.addChild(text);

  containers.clock.x = app.screen.width / 2;
  containers.clock.y = clockSprite.height / 2 + 10;

  app.stage.addChild(containers.clock);

  let countdown = 30;
  const countdownInterval = setInterval(() => {
    countdown--;
    text.text = countdown.toString();
    text.style.fill = countdown <= 5 && countdown > 0 ? "#FF0000" : "#256066";

    if (countdown <= 0) {
      clearInterval(countdownInterval);
    }
  }, 1000);

  window.addEventListener("resize", () => {
    containers.clock!.x = app.screen.width / 2;
    containers.clock!.y = clockSprite.height / 2 + 10;
  });
};

onMounted(async () => {
  app = new PIXI.Application();

  // Define your game's design dimensions
  const GAME_WIDTH = 1920;
  const GAME_HEIGHT = 1080;

  await app.init({
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: 0x1099bb,
    antialias: true,
    autoDensity: true,
    resolution: window.devicePixelRatio || 2,
    powerPreference: "high-performance",
    roundPixels: true,
  });

  const canvas = app.canvas as HTMLCanvasElement;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";

  pixiContainer.value!.appendChild(canvas);

  // Create a game container to hold all your game elements
  const gameContainer = new PIXI.Container();
  app.stage.addChild(gameContainer);

  // Create and attach the resize handler
  const handleResize = createResizeHandler(
    gameContainer,
    GAME_WIDTH,
    GAME_HEIGHT
  );
  
  window.addEventListener("resize", handleResize);
  handleResize(); // Call once to set initial size

  // Add all your game elements to gameContainer instead of app.stage
  await mainBackground(); // You'll need to modify these to add to gameContainer
  await burgerBtn();
  await mapBtn();
  await profile();
  await clock();
});
</script>

<template>
  <div ref="pixiContainer" class="h-screen w-full"></div>
</template>
