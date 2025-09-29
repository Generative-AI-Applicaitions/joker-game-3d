// Game state
const gameState = {
  score: 0,
  health: 100,
  isGameActive: false,
  level: 1,
  enemySpeed: 0.05,
  enemySpawnRate: 2000, // milliseconds
  lastSpawnTime: 0
};

// DOM elements
const scoreDisplay = document.getElementById("score-display");
const healthDisplay = document.getElementById("health-display");
const healthFill = document.querySelector(".health-fill");
const gameOverScreen = document.getElementById("game-over");
const finalScoreDisplay = document.getElementById("final-score");
const restartButton = document.getElementById("restart-button");
const startScreen = document.getElementById("start-screen");
const playButton = document.getElementById("play-button");

// Three.js setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x111111);
document.getElementById("game-container").appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0x444444);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 10, 7);
scene.add(directionalLight);

// Fog for atmosphere
scene.fog = new THREE.Fog(0x111111, 2, 30);

function createJokerCharacter() {
  // Create a group to hold all character parts
  const jokerCharacter = new THREE.Group();

  // Colors for Joker theme
  const purpleColor = 0x7b1fa2;
  const greenColor = 0x4caf50;
  const whiteColor = 0xffffff;
  const redColor = 0xff0000;

  // Head - slightly elongated for Joker look
  const headGeometry = new THREE.SphereGeometry(0.5, 32, 32);
  const headMaterial = new THREE.MeshPhongMaterial({
    color: whiteColor,
    shininess: 80
  });
  const head = new THREE.Mesh(headGeometry, headMaterial);
  head.position.y = 1.8;
  jokerCharacter.add(head);

  // Joker smile - curved red line
  const smileGeometry = new THREE.TorusGeometry(0.3, 0.05, 16, 32, Math.PI);
  const smileMaterial = new THREE.MeshPhongMaterial({ color: redColor });
  const smile = new THREE.Mesh(smileGeometry, smileMaterial);
  smile.position.set(0, 1.6, 0.4);
  smile.rotation.set(Math.PI / 2, 0, 0);
  jokerCharacter.add(smile);

  // Eyes
  const eyeGeometry = new THREE.SphereGeometry(0.1, 16, 16);
  const eyeMaterial = new THREE.MeshPhongMaterial({ color: 0x000000 });

  const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  leftEye.position.set(-0.2, 1.9, 0.4);
  jokerCharacter.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  rightEye.position.set(0.2, 1.9, 0.4);
  jokerCharacter.add(rightEye);

  // Eyebrows - angled for mischievous look
  const eyebrowGeometry = new THREE.BoxGeometry(0.25, 0.05, 0.05);
  const eyebrowMaterial = new THREE.MeshPhongMaterial({ color: 0x000000 });

  const leftEyebrow = new THREE.Mesh(eyebrowGeometry, eyebrowMaterial);
  leftEyebrow.position.set(-0.2, 2.05, 0.4);
  leftEyebrow.rotation.z = -Math.PI / 8;
  jokerCharacter.add(leftEyebrow);

  const rightEyebrow = new THREE.Mesh(eyebrowGeometry, eyebrowMaterial);
  rightEyebrow.position.set(0.2, 2.05, 0.4);
  rightEyebrow.rotation.z = Math.PI / 8;
  jokerCharacter.add(rightEyebrow);

  // Joker hair - wild and green
  for (let i = 0; i < 8; i++) {
    const hairGeometry = new THREE.ConeGeometry(0.15, 0.4, 16);
    const hairMaterial = new THREE.MeshPhongMaterial({
      color: greenColor,
      shininess: 30
    });
    const hairStrand = new THREE.Mesh(hairGeometry, hairMaterial);

    // Position hair around the top of the head with some randomness
    const angle = (i / 8) * Math.PI * 2;
    hairStrand.position.set(
      Math.cos(angle) * 0.4,
      2.3 + Math.sin(i) * 0.1,
      Math.sin(angle) * 0.4
    );

    // Orient hair to point outward
    hairStrand.lookAt(
      new THREE.Vector3(Math.cos(angle) * 2, 2.3, Math.sin(angle) * 2)
    );

    jokerCharacter.add(hairStrand);
  }

  // Body - purple suit
  const bodyGeometry = new THREE.CylinderGeometry(0.4, 0.3, 1.2, 32);
  const bodyMaterial = new THREE.MeshPhongMaterial({
    color: purpleColor,
    shininess: 50
  });
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.y = 0.9;
  jokerCharacter.add(body);

  // Suit jacket details
  const jacketDetailGeometry = new THREE.PlaneGeometry(0.6, 1);
  const jacketDetailMaterial = new THREE.MeshPhongMaterial({
    color: 0x6a1b9a, // Darker purple
    side: THREE.DoubleSide
  });
  const jacketDetail = new THREE.Mesh(
    jacketDetailGeometry,
    jacketDetailMaterial
  );
  jacketDetail.position.set(0, 0.9, 0.31);
  jokerCharacter.add(jacketDetail);

  // Bowtie - classic Joker accessory
  const bowtieGeometry = new THREE.BoxGeometry(0.4, 0.15, 0.1);
  const bowtieMaterial = new THREE.MeshPhongMaterial({ color: greenColor });
  const bowtie = new THREE.Mesh(bowtieGeometry, bowtieMaterial);
  bowtie.position.set(0, 1.4, 0.35);
  jokerCharacter.add(bowtie);

  // Bowtie center knot
  const knotGeometry = new THREE.SphereGeometry(0.08, 16, 16);
  const knot = new THREE.Mesh(knotGeometry, bowtieMaterial);
  knot.position.set(0, 1.4, 0.4);
  jokerCharacter.add(knot);

  // Arms
  const armGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.8, 16);
  const armMaterial = new THREE.MeshPhongMaterial({ color: purpleColor });

  const leftArm = new THREE.Mesh(armGeometry, armMaterial);
  leftArm.position.set(-0.5, 0.9, 0);
  leftArm.rotation.z = Math.PI / 6;
  jokerCharacter.add(leftArm);

  const rightArm = new THREE.Mesh(armGeometry, armMaterial);
  rightArm.position.set(0.5, 0.9, 0);
  rightArm.rotation.z = -Math.PI / 6;
  jokerCharacter.add(rightArm);

  // Hands - white gloves
  const handGeometry = new THREE.SphereGeometry(0.15, 16, 16);
  const handMaterial = new THREE.MeshPhongMaterial({ color: whiteColor });

  const leftHand = new THREE.Mesh(handGeometry, handMaterial);
  leftHand.position.set(-0.8, 0.6, 0);
  jokerCharacter.add(leftHand);

  const rightHand = new THREE.Mesh(handGeometry, handMaterial);
  rightHand.position.set(0.8, 0.6, 0);
  jokerCharacter.add(rightHand);

  // Legs
  const legGeometry = new THREE.CylinderGeometry(0.15, 0.15, 0.8, 16);
  const legMaterial = new THREE.MeshPhongMaterial({ color: purpleColor });

  const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
  leftLeg.position.set(-0.2, 0.1, 0);
  jokerCharacter.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
  rightLeg.position.set(0.2, 0.1, 0);
  jokerCharacter.add(rightLeg);

  // Feet - fancy shoes
  const footGeometry = new THREE.BoxGeometry(0.2, 0.1, 0.3);
  const footMaterial = new THREE.MeshPhongMaterial({ color: 0x000000 });

  const leftFoot = new THREE.Mesh(footGeometry, footMaterial);
  leftFoot.position.set(-0.2, -0.35, 0.1);
  jokerCharacter.add(leftFoot);

  const rightFoot = new THREE.Mesh(footGeometry, footMaterial);
  rightFoot.position.set(0.2, -0.35, 0.1);
  jokerCharacter.add(rightFoot);

  // Joker prop - playing card
  const cardGeometry = new THREE.PlaneGeometry(0.3, 0.4);
  const cardMaterial = new THREE.MeshPhongMaterial({
    color: whiteColor,
    side: THREE.DoubleSide
  });
  const card = new THREE.Mesh(cardGeometry, cardMaterial);
  card.position.set(0.8, 0.7, 0.2);
  card.rotation.set(0, -Math.PI / 6, 0);
  jokerCharacter.add(card);

  // Card symbol
  const symbolGeometry = new THREE.CircleGeometry(0.05, 32);
  const symbolMaterial = new THREE.MeshBasicMaterial({ color: redColor });
  const symbol = new THREE.Mesh(symbolGeometry, symbolMaterial);
  symbol.position.set(0.8, 0.7, 0.21);
  jokerCharacter.add(symbol);

  // Store references to animated parts for the animate function
  jokerCharacter.userData = {
    smile: smile,
    head: head,
    leftArm: leftArm,
    rightArm: rightArm,
    originalY: jokerCharacter.position.y,
    bobHeight: 0.1,
    bobSpeed: 1.5
  };

  // Position the character
  jokerCharacter.position.y = 0;

  return jokerCharacter;
}

// Create the joker character instead of the box player
const player = createJokerCharacter();
scene.add(player);

// Floor
const floorGeometry = new THREE.PlaneGeometry(50, 50, 10, 10);
const floorMaterial = new THREE.MeshPhongMaterial({
  color: 0x111111,
  side: THREE.DoubleSide,
  wireframe: false
});
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = Math.PI / 2;
floor.position.y = -0.5;
scene.add(floor);

// Create a checkered pattern for the floor
const floorSize = 50;
const tileSize = 5;
for (let x = -floorSize / 2; x < floorSize / 2; x += tileSize) {
  for (let z = -floorSize / 2; z < floorSize / 2; z += tileSize) {
    const tileGeometry = new THREE.PlaneGeometry(
      tileSize * 0.9,
      tileSize * 0.9
    );
    const color =
      (Math.floor(x / tileSize) + Math.floor(z / tileSize)) % 2 === 0
        ? 0x4a148c
        : 0x7b1fa2;
    const tileMaterial = new THREE.MeshPhongMaterial({
      color: color,
      side: THREE.DoubleSide
    });
    const tile = new THREE.Mesh(tileGeometry, tileMaterial);
    tile.rotation.x = Math.PI / 2;
    tile.position.set(x + tileSize / 2, -0.49, z + tileSize / 2);
    scene.add(tile);
  }
}

// Set camera position
camera.position.set(0, 5, 10);
camera.lookAt(player.position);

// Arrays to hold game objects
const enemies = [];
const collectibles = [];
const particles = [];

// Create enemy function
function createEnemy() {
  const enemyGeometry = new THREE.SphereGeometry(0.5, 16, 16);
  const enemyMaterial = new THREE.MeshPhongMaterial({
    color: 0xff5252, // Red color for enemies
    emissive: 0xb71c1c,
    shininess: 30
  });
  const enemy = new THREE.Mesh(enemyGeometry, enemyMaterial);

  // Random position around the player
  const angle = Math.random() * Math.PI * 2;
  const distance = 15 + Math.random() * 5;
  enemy.position.x = player.position.x + Math.cos(angle) * distance;
  enemy.position.z = player.position.z + Math.sin(angle) * distance;
  enemy.position.y = 0.5;

  // Add "face" to enemies
  const faceGeometry = new THREE.SphereGeometry(0.2, 8, 8);
  const faceMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const face = new THREE.Mesh(faceGeometry, faceMaterial);
  face.position.set(0.3, 0.2, 0.3);
  enemy.add(face);

  scene.add(enemy);
  enemies.push(enemy);

  // Add tween animation
  enemy.userData = {
    bobHeight: 0.2,
    bobSpeed: 1 + Math.random() * 2,
    originalY: enemy.position.y
  };
}

// Create collectible function (Joker cards)
function createCollectible() {
  const cardGeometry = new THREE.BoxGeometry(0.7, 0.01, 1);
  const cardMaterial = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    shininess: 100
  });
  const card = new THREE.Mesh(cardGeometry, cardMaterial);

  // Add joker symbol
  const symbolGeometry = new THREE.CircleGeometry(0.2, 32);
  const symbolMaterial = new THREE.MeshBasicMaterial({ color: 0x4a148c });
  const symbol = new THREE.Mesh(symbolGeometry, symbolMaterial);
  symbol.position.z = 0.01;
  symbol.rotation.x = Math.PI / 2;
  card.add(symbol);

  // Random position on the floor
  card.position.x = Math.random() * 40 - 20;
  card.position.z = Math.random() * 40 - 20;
  card.position.y = 0;
  card.rotation.x = Math.PI / 2;

  scene.add(card);
  collectibles.push(card);

  // Add animation data
  card.userData = {
    rotationSpeed: 0.02,
    bobHeight: 0.3,
    bobSpeed: 1.5,
    originalY: card.position.y
  };
}

// Update particle effect function
function createParticleEffect(position, color, count = 30) {
  // Define Joker theme colors
  const jokerColors = [0x7b1fa2, 0x4caf50, 0xffd700, 0xff5252];

  for (let i = 0; i < count; i++) {
    // Use multiple colors for a more chaotic, Joker-like effect
    const particleColor =
      color || jokerColors[Math.floor(Math.random() * jokerColors.length)];

    // Randomize particle shapes for more visual interest
    let particleGeometry;
    const shapeType = Math.floor(Math.random() * 3);

    if (shapeType === 0) {
      // Sphere
      particleGeometry = new THREE.SphereGeometry(0.1, 8, 8);
    } else if (shapeType === 1) {
      // Cube
      particleGeometry = new THREE.BoxGeometry(0.15, 0.15, 0.15);
    } else {
      // Card-like shape
      particleGeometry = new THREE.PlaneGeometry(0.2, 0.25);
    }

    const particleMaterial = new THREE.MeshBasicMaterial({
      color: particleColor,
      transparent: true,
      opacity: 0.8
    });

    const particle = new THREE.Mesh(particleGeometry, particleMaterial);

    particle.position.copy(position);

    // Random velocity
    particle.userData = {
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.2,
        Math.random() * 0.2 + 0.1,
        (Math.random() - 0.5) * 0.2
      ),
      rotationSpeed: {
        x: (Math.random() - 0.5) * 0.1,
        y: (Math.random() - 0.5) * 0.1,
        z: (Math.random() - 0.5) * 0.1
      },
      lifetime: 60 // frames
    };

    scene.add(particle);
    particles.push(particle);
  }
}

// Update the particle effects function
function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const particle = particles[i];

    // Apply velocity
    particle.position.add(particle.userData.velocity);

    // Apply gravity
    particle.userData.velocity.y -= 0.01;

    // Apply rotation for more dynamic movement
    if (particle.userData.rotationSpeed) {
      particle.rotation.x += particle.userData.rotationSpeed.x;
      particle.rotation.y += particle.userData.rotationSpeed.y;
      particle.rotation.z += particle.userData.rotationSpeed.z;
    }

    // Decrease lifetime
    particle.userData.lifetime--;

    // Remove if lifetime expired
    if (particle.userData.lifetime <= 0) {
      scene.remove(particle);
      particles.splice(i, 1);
    } else {
      // Fade out
      particle.material.opacity *= 0.97;
      // Scale down
      particle.scale.multiplyScalar(0.97);
    }
  }
}

// Collision detection
function checkCollisions() {
  const playerPosition = player.position.clone();

  // Check enemy collisions
  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];
    const distance = playerPosition.distanceTo(enemy.position);

    if (distance < 1.5) {
      // Player hit by enemy
      gameState.health -= 10;
      updateHealthDisplay();

      // Create particle effect
      createParticleEffect(enemy.position.clone(), 0xff0000);

      // Remove enemy
      scene.remove(enemy);
      enemies.splice(i, 1);

      // Check for game over
      if (gameState.health <= 0) {
        endGame();
      }
    }
  }

  // Check collectible collisions
  for (let i = collectibles.length - 1; i >= 0; i--) {
    const collectible = collectibles[i];
    const distance = playerPosition.distanceTo(collectible.position);

    if (distance < 1.5) {
      // Player collected item
      gameState.score += 100;
      updateScoreDisplay();

      // Create particle effect
      createParticleEffect(collectible.position.clone(), 0x4a148c);

      // Remove collectible
      scene.remove(collectible);
      collectibles.splice(i, 1);

      // Increase level if needed
      if (gameState.score % 1000 === 0) {
        increaseLevel();
      }
    }
  }
}

// Update displays

// Update displays
function updateScoreDisplay() {
  scoreDisplay.textContent = `Score: ${gameState.score}`;
}

function updateHealthDisplay() {
  healthDisplay.innerHTML = `Health: ${gameState.health}
        <div class="health-bar">
          <div class="health-fill" style="width: ${gameState.health}%"></div>
        </div>`;
  healthFill.style.width = `${gameState.health}%`;
}

// Increase level
function increaseLevel() {
  gameState.level++;
  gameState.enemySpeed += 0.01;
  gameState.enemySpawnRate = Math.max(500, gameState.enemySpawnRate - 200);

  // Display level up message
  levelUpDisplay.textContent = `LEVEL UP! ${gameState.level}`;
  levelUpDisplay.style.display = "block";
  setTimeout(() => {
    levelUpDisplay.style.display = "none";
  }, 2000);

  // Add a burst of collectibles
  for (let i = 0; i < 5; i++) {
    createCollectible();
  }
}

// End game
function endGame() {
  gameState.isGameActive = false;
  finalScoreDisplay.textContent = gameState.score;
  gameOverScreen.style.display = "block";
}

// Reset game
function resetGame() {
  // Clear all game objects
  for (let i = enemies.length - 1; i >= 0; i--) {
    scene.remove(enemies[i]);
  }
  enemies.length = 0;

  for (let i = collectibles.length - 1; i >= 0; i--) {
    scene.remove(collectibles[i]);
  }
  collectibles.length = 0;

  for (let i = particles.length - 1; i >= 0; i--) {
    scene.remove(particles[i]);
  }
  particles.length = 0;

  // Reset game state
  gameState.score = 0;
  gameState.health = 100;
  gameState.level = 1;
  gameState.enemySpeed = 0.05;
  gameState.enemySpawnRate = 2000;
  gameState.isGameActive = true;

  // Reset player position
  player.position.set(0, 1, 0);

  // Update displays
  updateScoreDisplay();
  updateHealthDisplay();

  // Hide game over screen
  gameOverScreen.style.display = "none";

  // Spawn initial collectibles
  for (let i = 0; i < 5; i++) {
    createCollectible();
  }
}

// Movement controls
const keys = { up: false, down: false, left: false, right: false };

document.addEventListener("keydown", (event) => {
  switch (event.key) {
    case "ArrowUp":
    case "w":
      keys.up = true;
      break;
    case "ArrowDown":
    case "s":
      keys.down = true;
      break;
    case "ArrowLeft":
    case "a":
      keys.left = true;
      break;
    case "ArrowRight":
    case "d":
      keys.right = true;
      break;
    case " ":
      // Dodge move/Teleport
      if (gameState.isGameActive) {
        const moveDirection = new THREE.Vector3(0, 0, 0);
        if (keys.up) moveDirection.z -= 1;
        if (keys.down) moveDirection.z += 1;
        if (keys.left) moveDirection.x -= 1;
        if (keys.right) moveDirection.x += 1;

        if (moveDirection.length() > 0) {
          moveDirection.normalize().multiplyScalar(3);
          player.position.add(moveDirection);
          createParticleEffect(player.position.clone(), 0x9c27b0, 15);
        }
      }
      break;
  }
});

document.addEventListener("keyup", (event) => {
  switch (event.key) {
    case "ArrowUp":
    case "w":
      keys.up = false;
      break;
    case "ArrowDown":
    case "s":
      keys.down = false;
      break;
    case "ArrowLeft":
    case "a":
      keys.left = false;
      break;
    case "ArrowRight":
    case "d":
      keys.right = false;
      break;
  }
});

// Handle player movement
function movePlayer() {
  const moveSpeed = 0.15;
  if (keys.up) player.position.z -= moveSpeed;
  if (keys.down) player.position.z += moveSpeed;
  if (keys.left) player.position.x -= moveSpeed;
  if (keys.right) player.position.x += moveSpeed;

  // Limit player to floor boundaries
  player.position.x = Math.max(-20, Math.min(20, player.position.x));
  player.position.z = Math.max(-20, Math.min(20, player.position.z));

  // Update camera position to follow player
  camera.position.x = player.position.x;
  camera.position.z = player.position.z + 10;
  camera.lookAt(player.position);
}

// Update enemy positions
function updateEnemies() {
  for (const enemy of enemies) {
    // Move towards player
    const direction = new THREE.Vector3();
    direction.subVectors(player.position, enemy.position).normalize();
    enemy.position.add(direction.multiplyScalar(gameState.enemySpeed));

    // Bobbing animation
    enemy.position.y =
      enemy.userData.originalY +
      Math.sin(Date.now() * 0.003 * enemy.userData.bobSpeed) *
        enemy.userData.bobHeight;

    // Rotate to face player
    enemy.lookAt(player.position);
  }
}

// Update collectibles
function updateCollectibles() {
  for (const collectible of collectibles) {
    // Rotation animation
    collectible.rotation.z += collectible.userData.rotationSpeed;

    // Bobbing animation
    collectible.position.y =
      collectible.userData.originalY +
      Math.sin(Date.now() * 0.002 * collectible.userData.bobSpeed) *
        collectible.userData.bobHeight;
  }
}

// Spawn enemies based on difficulty
function spawnEnemies() {
  const now = Date.now();
  if (
    now - gameState.lastSpawnTime > gameState.enemySpawnRate &&
    enemies.length < 10 + gameState.level * 2
  ) {
    createEnemy();
    gameState.lastSpawnTime = now;
  }
}

// Main game loop
// Replace or modify your main animation loop function
function animate() {
  requestAnimationFrame(animate);

  if (gameState.isGameActive) {
    movePlayer();
    updateEnemies();
    updateCollectibles();
    updateParticles();
    checkCollisions();
    spawnEnemies();

    // Occasionally spawn collectibles
    if (Math.random() < 0.002 && collectibles.length < 10) {
      createCollectible();
    }

    // Joker character animations
    if (player && player.userData) {
      // Bobbing animation
      player.position.y =
        player.userData.originalY +
        Math.sin(Date.now() * 0.002 * player.userData.bobSpeed) *
          player.userData.bobHeight;

      // If we have defined parts in userData, animate them
      if (player.userData.smile) {
        // Make the mouth open and close in a laughing motion
        player.userData.smile.scale.y = 1 + Math.sin(Date.now() * 0.01) * 0.3;
      }

      if (player.userData.head) {
        // Slight head bobbing
        player.userData.head.scale.y = 1 + Math.sin(Date.now() * 0.01) * 0.05;
      }

      if (player.userData.leftArm && player.userData.rightArm) {
        // Arm movement
        player.userData.leftArm.rotation.x = Math.sin(Date.now() * 0.003) * 0.2;
        player.userData.rightArm.rotation.x =
          -Math.sin(Date.now() * 0.003) * 0.2;
      }
    }
  }

  renderer.render(scene, camera);
}

// Handle window resizing
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Event listeners
playButton.addEventListener("click", () => {
  startScreen.style.display = "none";
  resetGame();
});

restartButton.addEventListener("click", () => {
  resetGame();
});

// Add special visual effects to the scene
function addBackgroundEffects() {
  // Add joker card decorations to the scene
  for (let i = 0; i < 10; i++) {
    const cardGeometry = new THREE.BoxGeometry(2, 0.05, 3);
    const cardMaterial = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      emissive: 0x222222,
      shininess: 50
    });
    const card = new THREE.Mesh(cardGeometry, cardMaterial);

    // Random position and rotation
    card.position.set(
      Math.random() * 40 - 20,
      Math.random() * 5 + 5,
      Math.random() * 40 - 20
    );
    card.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    scene.add(card);

    // Add joker symbol to card
    const symbolGeometry = new THREE.CircleGeometry(0.5, 32);
    const symbolMaterial = new THREE.MeshBasicMaterial({ color: 0x4a148c });
    const symbol = new THREE.Mesh(symbolGeometry, symbolMaterial);
    symbol.position.y = 0.03;
    symbol.rotation.x = Math.PI / 2;
    card.add(symbol);
  }

  // Add floating laughter text
  const laughTexts = ["HA", "HA HA", "HEE HEE", "HA HA HA"];
  for (let i = 0; i < 15; i++) {
    // Create text sprite
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const context = canvas.getContext("2d");
    context.fillStyle = "#9c27b0";
    context.font = "80px Arial";
    context.fillText(
      laughTexts[Math.floor(Math.random() * laughTexts.length)],
      10,
      80
    );

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      opacity: 0.8
    });

    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(5, 2.5, 1);
    sprite.position.set(
      Math.random() * 80 - 40,
      Math.random() * 10 + 10,
      Math.random() * 80 - 40
    );

    scene.add(sprite);

    // Add animation data
    sprite.userData = {
      floatSpeed: 0.2 + Math.random() * 0.3,
      rotateSpeed: 0.005 + Math.random() * 0.01,
      originalY: sprite.position.y
    };

    // Update in animation loop
    const updateLaughText = () => {
      sprite.position.y +=
        Math.sin(Date.now() * 0.001 * sprite.userData.floatSpeed) * 0.01;
      sprite.rotation.z += sprite.userData.rotateSpeed;
      requestAnimationFrame(updateLaughText);
    };
    updateLaughText();
  }
}

// Add special attack function
// Update the special attack function
function jokerSpecialAttack() {
  // Create a wave effect
  const waveGeometry = new THREE.RingGeometry(0, 0.5, 32);
  const waveMaterial = new THREE.MeshBasicMaterial({
    color: 0x9c27b0,
    transparent: true,
    opacity: 0.7
  });
  const wave = new THREE.Mesh(waveGeometry, waveMaterial);

  // Position at player's feet instead of center
  wave.position.copy(player.position);
  wave.position.y = 0.1;
  wave.rotation.x = Math.PI / 2;
  scene.add(wave);

  // Create laugh animation effect
  if (player.userData.smile) {
    // Exaggerate laugh animation during special attack
    const originalScale = player.userData.smile.scale.y;
    player.userData.smile.scale.y = 2;

    // Reset after attack
    setTimeout(() => {
      player.userData.smile.scale.y = originalScale;
    }, 1000);
  }

  // Add "HA HA" text above player
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  context.fillStyle = "#9c27b0";
  context.font = "80px Arial";
  context.fillText("HA HA HA!", 10, 80);

  const texture = new THREE.CanvasTexture(canvas);
  const spriteMaterial = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: 0.8
  });

  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(3, 1.5, 1);
  sprite.position.copy(player.position);
  sprite.position.y += 3;
  scene.add(sprite);

  // Fade out and remove sprite
  setTimeout(() => {
    const fadeOut = setInterval(() => {
      sprite.material.opacity -= 0.05;
      if (sprite.material.opacity <= 0) {
        clearInterval(fadeOut);
        scene.remove(sprite);
      }
    }, 50);
  }, 500);

  // Animate the wave
  const expandWave = () => {
    wave.scale.x += 0.2;
    wave.scale.y += 0.2;
    wave.scale.z += 0.2;
    wave.material.opacity -= 0.01;

    // Damage enemies within range
    const waveRadius = wave.scale.x * 0.5;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const enemy = enemies[i];
      const distance = player.position.distanceTo(enemy.position);

      if (distance < waveRadius) {
        // Create explosion effect
        createParticleEffect(enemy.position.clone(), 0xff5252, 20);

        // Remove enemy
        scene.remove(enemy);
        enemies.splice(i, 1);

        // Add score
        gameState.score += 50;
        updateScoreDisplay();
      }
    }

    if (wave.material.opacity > 0) {
      requestAnimationFrame(expandWave);
    } else {
      scene.remove(wave);
    }
  };
  expandWave();

  // Add cooldown to prevent spam
  const attackButton = document.querySelector('[data-key="f"]');
  if (attackButton) {
    attackButton.disabled = true;
    setTimeout(() => {
      attackButton.disabled = false;
    }, 2000);
  }
}

// Add special attack key
document.addEventListener("keydown", (event) => {
  if (event.key === "f" && gameState.isGameActive) {
    jokerSpecialAttack();
  }
});

// Add special attack key
document.addEventListener("keydown", (event) => {
  if (event.key === "f" && gameState.isGameActive) {
    jokerSpecialAttack();
  }
});

// Initialize game
addBackgroundEffects();
animate();

// Display controls on console for debugging
console.log(
  "Controls: Arrow keys or WASD to move, Space to dash, F for special attack"
);
const btnUp = document.getElementById("btn-up");
const btnDown = document.getElementById("btn-down");
const btnLeft = document.getElementById("btn-left");
const btnRight = document.getElementById("btn-right");
const btnAttack = document.getElementById("btn-attack");

if (btnUp && btnDown && btnLeft && btnRight && btnAttack) {
  btnUp.addEventListener("touchstart", () => (keys.up = true));
  btnUp.addEventListener("touchend", () => (keys.up = false));
  btnDown.addEventListener("touchstart", () => (keys.down = true));
  btnDown.addEventListener("touchend", () => (keys.down = false));
  btnLeft.addEventListener("touchstart", () => (keys.left = true));
  btnLeft.addEventListener("touchend", () => (keys.left = false));
  btnRight.addEventListener("touchstart", () => (keys.right = true));
  btnRight.addEventListener("touchend", () => (keys.right = false));

  // Special "F" attack
  btnAttack.addEventListener("touchstart", () => {
    if (gameState.isGameActive) {
      jokerSpecialAttack();
    }
  });
}
