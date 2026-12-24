/**
 * G1517: NAUTILUS ALEMBIC
 * Player Character: Movement, Gravity, Platform Collision & Animation States
 */

export class Player {
  constructor(x, y) {
    this.spawnX = x;
    this.spawnY = y;
    this.w = 34;
    this.h = 52;

    // Physics constants
    this.gravity = 1550;
    this.maxFallSpeed = 820;
    this.moveSpeed = 340;
    this.groundAccel = 2600;
    this.airAccel = 1800;
    this.groundFriction = 2400;
    this.jumpForce = -620;

    // Responsiveness helpers
    this.coyoteTimeMax = 0.1;
    this.jumpBufferMax = 0.12;

    this.reset();
  }

  reset() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.facing = 1; // 1 = right, -1 = left
    this.state = 'idle'; // 'idle' | 'run' | 'jump' | 'fall'
    this.animTime = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
  }

  update(dt, input, platforms, bounds, audio = null) {
    this.animTime += dt;

    // Horizontal movement
    const dir = (input.moveRight ? 1 : 0) - (input.moveLeft ? 1 : 0);
    if (dir !== 0) {
      this.facing = dir;
      const accel = this.onGround ? this.groundAccel : this.airAccel;
      this.vx += dir * accel * dt;
      if (Math.abs(this.vx) > this.moveSpeed) {
        this.vx = dir * this.moveSpeed;
      }
    } else {
      const decel = this.onGround ? this.groundFriction : this.airAccel * 0.45;
      if (Math.abs(this.vx) <= decel * dt) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * decel * dt;
      }
    }

    // Coyote time & jump buffering
    if (this.onGround) {
      this.coyoteTimer = this.coyoteTimeMax;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      this.jumpBufferTimer = this.jumpBufferMax;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = this.jumpForce;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      if (audio) audio.playJump();
    }

    // Variable jump height when releasing jump early
    if (!input.jumpHeld && this.vy < -200) {
      this.vy += this.gravity * 1.4 * dt;
    }

    // Apply gravity
    this.vy = Math.min(this.maxFallSpeed, this.vy + this.gravity * dt);

    // Move & resolve X
    this.x += this.vx * dt;
    if (this.x < bounds.left) {
      this.x = bounds.left;
      this.vx = 0;
    } else if (this.x + this.w > bounds.right) {
      this.x = bounds.right - this.w;
      this.vx = 0;
    }

    for (const p of platforms) {
      if (this.aabbOverlap(this.x, this.y, this.w, this.h, p.x, p.y, p.w, p.h)) {
        if (this.vx > 0) {
          this.x = p.x - this.w;
        } else if (this.vx < 0) {
          this.x = p.x + p.w;
        }
        this.vx = 0;
      }
    }

    // Move & resolve Y
    this.y += this.vy * dt;
    this.onGround = false;

    for (const p of platforms) {
      if (this.aabbOverlap(this.x, this.y, this.w, this.h, p.x, p.y, p.w, p.h)) {
        if (this.vy > 0) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
        } else if (this.vy < 0) {
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }

    // Floor safety clamp
    if (this.y + this.h > bounds.bottom) {
      this.y = bounds.bottom - this.h;
      this.vy = 0;
      this.onGround = true;
    }

    // Update animation state
    if (!this.onGround) {
      this.state = this.vy < 0 ? 'jump' : 'fall';
    } else if (Math.abs(this.vx) > 20) {
      this.state = 'run';
      if (audio) audio.playStep();
    } else {
      this.state = 'idle';
    }
  }

  aabbOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  render(ctx) {
    ctx.save();
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;

    ctx.translate(cx, cy);
    ctx.scale(this.facing, 1);

    const bob = this.state === 'idle' ? Math.sin(this.animTime * 4) * 1.5 : 0;
    const legSwing = this.state === 'run' ? Math.sin(this.animTime * 16) * 7 : 0;
    const stretchY = this.state === 'jump' ? 1.07 : this.state === 'fall' ? 0.94 : 1;
    const stretchX = 1 / stretchY;
    ctx.scale(stretchX, stretchY);

    // Legs
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-10 + legSwing * 0.4, 10, 7, 16);
    ctx.fillRect(3 - legSwing * 0.4, 10, 7, 16);

    // Brass boots
    ctx.fillStyle = '#c59b48';
    ctx.fillRect(-11 + legSwing * 0.4, 22, 9, 4);
    ctx.fillRect(2 - legSwing * 0.4, 22, 9, 4);

    // Diving suit torso
    ctx.fillStyle = '#0f3d5e';
    ctx.fillRect(-12, -8 + bob, 24, 20);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-12, -8 + bob, 24, 20);

    // Brass diving helmet
    ctx.fillStyle = '#c59b48';
    ctx.beginPath();
    ctx.arc(0, -16 + bob, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a682c';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing cyan visor
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(4, -16 + bob, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
