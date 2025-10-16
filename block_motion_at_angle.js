// Global variables and configurations
const canvas = document.createElement('canvas');
canvas.width = 800;
canvas.height = 600;
document.body.appendChild(canvas);
const ctx = canvas.getContext('2d');

let appliedForceMagnitude = 50;
let appliedForceAngle = Math.PI / 4; // 45 degrees in radians
let blockMass = 10;

let move = false;
const dt = 1 / 60; // time step in seconds at 60fps

// Block object representing square with infinite inertia
class Block {
  constructor(mass) {
    this.mass = mass;
    this.width = 50;
    this.height = 50;
    this.position = { x: canvas.width / 2 - this.width / 2, y: canvas.height / 2 - this.height / 2 };
    this.velocity = { x: 0, y: 0 };
    this.acceleration = { x: 0, y: 0 };
  }

  applyForce(force) {
    this.acceleration.x = force.x / this.mass;
    this.acceleration.y = force.y / this.mass;
  }

  update() {
    if (move) {
      this.velocity.x += this.acceleration.x * dt;
      this.velocity.y += this.acceleration.y * dt;

      this.position.x += this.velocity.x;
      this.position.y += this.velocity.y;

      // Boundary checks
      if (this.position.x < 0) {
        this.position.x = 0;
        this.velocity.x = 0;
      }
      if (this.position.x + this.width > canvas.width) {
        this.position.x = canvas.width - this.width;
        this.velocity.x = 0;
      }
      if (this.position.y < 0) {
        this.position.y = 0;
        this.velocity.y = 0;
      }
      if (this.position.y + this.height > canvas.height) {
        this.position.y = canvas.height - this.height;
        this.velocity.y = 0;
      }
    } else {
      // Reset when not moving
      this.velocity.x = 0;
      this.velocity.y = 0;
      this.acceleration.x = 0;
      this.acceleration.y = 0;
      this.position.x = canvas.width / 2 - this.width / 2;
      this.position.y = canvas.height / 2 - this.height / 2;
    }
  }

  draw() {
    ctx.fillStyle = '#f55a3c';
    ctx.fillRect(this.position.x, this.position.y, this.width, this.height);
  }
}

const block = new Block(blockMass);

// Draw the force arrow on the block
function drawForceArrow() {
  const startX = block.position.x + block.width / 2;
  const startY = block.position.y + block.height / 2;
  const length = appliedForceMagnitude * 2;
  const endX = startX + length * Math.cos(appliedForceAngle);
  const endY = startY + length * Math.sin(appliedForceAngle);

  ctx.strokeStyle = 'black';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  // Arrowhead
  const headLength = 10;
  const angle = Math.atan2(endY - startY, endX - startX);
  ctx.beginPath();
  ctx.moveTo(endX, endY);
  ctx.lineTo(endX - headLength * Math.cos(angle - Math.PI / 6), endY - headLength * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(endX - headLength * Math.cos(angle + Math.PI / 6), endY - headLength * Math.sin(angle + Math.PI / 6));
  ctx.lineTo(endX, endY);
  ctx.fillStyle = 'black';
  ctx.fill();
}

// Draw simulation info labels
function drawLabels() {
  ctx.fillStyle = 'black';
  ctx.font = '16px Arial';
  ctx.fillText(`Force Magnitude: ${appliedForceMagnitude.toFixed(1)} N`, 10, 30);
  ctx.fillText(`Force Angle: ${(appliedForceAngle * 180 / Math.PI).toFixed(1)}°`, 10, 60);
  ctx.fillText(`Mass: ${blockMass.toFixed(1)} kg`, 10, 90);
  if (move) {
    ctx.fillText(`Velocity: (${block.velocity.x.toFixed(2)}, ${block.velocity.y.toFixed(2)}) px/frame`, 10, 120);
  } else {
    ctx.fillText('Press Start to begin motion', 10, 120);
  }
}

// Main draw loop
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  block.draw();
  drawForceArrow();
  drawLabels();
  requestAnimationFrame(draw);
}

// Update physics loop
function update() {
  if (move) {
    const force = {
      x: appliedForceMagnitude * Math.cos(appliedForceAngle),
      y: appliedForceMagnitude * Math.sin(appliedForceAngle)
    };
    block.applyForce(force);
    block.update();
  }
  setTimeout(update, dt * 1000);
}

// Control panel in the style requested
function createControlPanel() {
  const panel = document.createElement('div');
  panel.style.position = 'fixed';
  panel.style.top = '20px';
  panel.style.right = '20px';
  panel.style.width = '320px';
  panel.style.backgroundColor = '#202123';
  panel.style.border = '1px solid #4D4D4F';
  panel.style.borderRadius = '8px';
  panel.style.color = '#ECECF1';
  panel.style.padding = '15px';
  panel.style.fontFamily = 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
  panel.style.fontSize = '14px';
  panel.style.zIndex = '1000';

  panel.innerHTML = `
    <div style="text-align:center; font-weight:bold; font-size:16px; margin-bottom:10px; color:#10A37F;">Force Applied Simulation Controls</div>
    
    <label for="forceRange">Force Magnitude (N): <span id="forceValue">${appliedForceMagnitude}</span></label>
    <input type="range" id="forceRange" min="0" max="200" step="1" value="${appliedForceMagnitude}" />
    
    <label for="angleRange" style="margin-top:10px;">Force Angle (degrees): <span id="angleValue">${(appliedForceAngle * 180 / Math.PI).toFixed(1)}</span></label>
    <input type="range" id="angleRange" min="0" max="360" step="1" value="${(appliedForceAngle * 180 / Math.PI).toFixed(1)}" />
    
    <label for="massRange" style="margin-top:10px;">Mass (kg): <span id="massValue">${blockMass}</span></label>
    <input type="range" id="massRange" min="1" max="50" step="0.1" value="${blockMass}" />
    
    <div style="margin-top:15px; text-align:center;">
      <button id="startButton" style="margin-right:10px; background-color:#4CAF50; border:none; padding:8px 12px; color:white; cursor:pointer; border-radius:4px;">Start</button>
      <button id="resetButton" style="background-color:#f44336; border:none; padding:8px 12px; color:white; cursor:pointer; border-radius:4px;">Reset</button>
    </div>
  `;

  document.body.appendChild(panel);

  // Event listeners for controls
  const forceRange = document.getElementById('forceRange');
  const angleRange = document.getElementById('angleRange');
  const massRange = document.getElementById('massRange');
  const forceValue = document.getElementById('forceValue');
  const angleValue = document.getElementById('angleValue');
  const massValue = document.getElementById('massValue');
  const startButton = document.getElementById('startButton');
  const resetButton = document.getElementById('resetButton');

  forceRange.addEventListener('input', e => {
    appliedForceMagnitude = +e.target.value;
    forceValue.textContent = e.target.value;
    if(!move) {
      const force = {
        x: appliedForceMagnitude * Math.cos(appliedForceAngle),
        y: appliedForceMagnitude * Math.sin(appliedForceAngle)
      };
      block.applyForce(force);
    }
  });

  angleRange.addEventListener('input', e => {
    const val = +e.target.value;
    appliedForceAngle = val * Math.PI / 180;
    angleValue.textContent = val.toFixed(1);
    if(!move) {
      const force = {
        x: appliedForceMagnitude * Math.cos(appliedForceAngle),
        y: appliedForceMagnitude * Math.sin(appliedForceAngle)
      };
      block.applyForce(force);
    }
  });

  massRange.addEventListener('input', e => {
    blockMass = +e.target.value;
    block.mass = blockMass;
    massValue.textContent = e.target.value;
    if(!move) {
      const force = {
        x: appliedForceMagnitude * Math.cos(appliedForceAngle),
        y: appliedForceMagnitude * Math.sin(appliedForceAngle)
      };
      block.applyForce(force);
    }
  });

  startButton.addEventListener('click', () => {
    move = true;
  });

  resetButton.addEventListener('click', () => {
    move = false;
    block.position = { x: canvas.width / 2 - block.width / 2, y: canvas.height / 2 - block.height / 2 };
    block.velocity = { x:0, y:0 };
    block.acceleration = { x:0, y:0 };
  });
}

// Initialize control panel and run loops
createControlPanel();
block.applyForce({ x: appliedForceMagnitude * Math.cos(appliedForceAngle), y: appliedForceMagnitude * Math.sin(appliedForceAngle) });
draw();
update();
