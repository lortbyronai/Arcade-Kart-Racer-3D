import * as THREE from 'three';
import { RacerState, InputState } from '../types';
import { TrackSystem } from './track';
import { ParticleSystem } from './particles';
import { soundEngine } from './audio';
import { KartMeshHandles } from './kartModel';

export class KartPhysicsEngine {
  private track: TrackSystem;
  private particles: ParticleSystem;

  constructor(track: TrackSystem, particles: ParticleSystem) {
    this.track = track;
    this.particles = particles;
  }

  public updateRacer(
    state: RacerState,
    input: InputState,
    meshHandles: KartMeshHandles,
    delta: number,
    allRacers: RacerState[]
  ) {
    // Spin-out recovery timer
    if (state.spinOutTimer > 0) {
      state.spinOutTimer -= delta;
      state.speed *= Math.max(0, 1 - delta * 2);
      state.rotation.y += delta * 12;
      this.syncMesh(state, meshHandles, delta);
      return;
    }

    if (state.invulnerableTimer > 0) {
      state.invulnerableTimer -= delta;
    }

    // Respawn / Reset requested
    if (input.respawn) {
      this.respawnOnTrack(state);
      return;
    }

    const { config } = state;
    const isGrounded = true;

    // 1. Check if on road surface or grass
    const closest = this.track.getClosestTrackPoint(state.position.x, state.position.z);
    const halfW = this.track.roadWidth / 2;
    const isOffTrack = closest.distanceToCenter > halfW + 0.5;

    // 2. Handle Boost Timers
    if (state.boostTimer > 0) {
      state.boostTimer -= delta;
      if (state.boostTimer <= 0) {
        state.boostMultiplier = 1.0;
      }
    }

    // 3. Calculate Effective Max Speed & Acceleration
    let effectiveTopSpeed = config.topSpeed * state.boostMultiplier;
    let accelRate = config.acceleration;

    if (isOffTrack) {
      effectiveTopSpeed = Math.min(effectiveTopSpeed, config.topSpeed * 0.45);
      accelRate *= 0.6;
      // Emit grass dust
      if (Math.abs(state.speed) > 5 && Math.random() < 0.4) {
        this.particles.emitTireSmoke(
          new THREE.Vector3(state.position.x, state.position.y, state.position.z),
          true
        );
      }
    }

    // 4. Throttle & Braking
    if (input.throttle) {
      if (state.speed < effectiveTopSpeed) {
        state.speed += accelRate * delta * (state.boostTimer > 0 ? 1.4 : 1.0);
      } else {
        // Natural deceleration towards top speed if boosted ended
        state.speed -= 10 * delta;
      }
    } else if (input.brake) {
      if (state.speed > 0) {
        state.speed -= 35 * delta; // Strong braking
      } else if (state.speed > -12) {
        state.speed -= 14 * delta; // Reverse
      }
    } else {
      // Natural rolling drag
      const drag = isOffTrack ? 22 : 9;
      if (state.speed > 0) {
        state.speed = Math.max(0, state.speed - drag * delta);
      } else if (state.speed < 0) {
        state.speed = Math.min(0, state.speed + drag * delta);
      }
    }

    // 5. Steering & Drift Mechanics
    const speedRatio = Math.abs(state.speed) / config.topSpeed;
    const baseSteerSpeed = config.handling * (0.8 + speedRatio * 0.4);

    let rawSteer = 0;
    if (input.steerLeft) rawSteer += 1;
    if (input.steerRight) rawSteer -= 1;

    // Initiate Drift
    if (input.drift && !state.isDrifting && Math.abs(state.speed) > 12 && rawSteer !== 0) {
      state.isDrifting = true;
      state.driftDirection = rawSteer;
      state.driftTime = 0;
      state.driftLevel = 0;
    }

    // Continue or Cancel Drift
    if (state.isDrifting) {
      if (!input.drift || Math.abs(state.speed) < 8) {
        // Release Drift -> TRIGGER MINI TURBO BOOST!
        if (state.driftLevel > 0) {
          this.triggerDriftBoost(state);
        }
        state.isDrifting = false;
        state.driftDirection = 0;
        state.driftTime = 0;
        state.driftLevel = 0;
      } else {
        // Active drifting
        state.driftTime += delta;

        // Upgrade drift charge stages
        if (state.driftTime > 2.2) {
          state.driftLevel = 3; // Purple Ultra Mini-Turbo
        } else if (state.driftTime > 1.2) {
          state.driftLevel = 2; // Orange Super Mini-Turbo
        } else if (state.driftTime > 0.5) {
          state.driftLevel = 1; // Blue Mini-Turbo
        }

        // Steer dynamics inside drift: player can counter-steer to adjust radius
        const driftSteerMod = rawSteer * state.driftDirection;
        const driftAngularSpeed = (1.5 + driftSteerMod * 0.6) * baseSteerSpeed * state.driftDirection;
        state.angularVelocity = driftAngularSpeed;

        // Visual roll & slide angle
        state.rotation.roll = THREE.MathUtils.lerp(
          state.rotation.roll,
          -state.driftDirection * 0.18,
          delta * 10
        );

        // Emit drift sparks from rear tires
        if (state.driftLevel > 0) {
          const sparkWorldPos = new THREE.Vector3();
          if (state.driftDirection > 0) {
            meshHandles.rearRightWheel.getWorldPosition(sparkWorldPos);
          } else {
            meshHandles.rearLeftWheel.getWorldPosition(sparkWorldPos);
          }
          this.particles.emitDriftSparks(sparkWorldPos, state.driftLevel, state.rotation.y);
        }
      }
    } else {
      // Normal standard steering
      if (rawSteer !== 0 && Math.abs(state.speed) > 0.5) {
        const reverseFactor = state.speed < 0 ? -1 : 1;
        state.angularVelocity = rawSteer * baseSteerSpeed * reverseFactor;
      } else {
        state.angularVelocity = 0;
      }

      state.rotation.roll = THREE.MathUtils.lerp(
        state.rotation.roll,
        -rawSteer * 0.08 * speedRatio,
        delta * 8
      );
    }

    // Apply angular velocity to kart heading
    state.rotation.y += state.angularVelocity * delta;

    // 6. Forward Velocity & Slide Vector
    let heading = state.rotation.y;
    // Add visual drift angle offset to vehicle forward motion
    if (state.isDrifting) {
      heading += state.driftDirection * 0.38;
    }

    const vx = Math.sin(heading) * state.speed;
    const vz = Math.cos(heading) * state.speed;

    state.position.x += vx * delta;
    state.position.z += vz * delta;

    // Follow terrain elevation smoothly
    state.position.y = THREE.MathUtils.lerp(state.position.y, closest.point.y + 0.1, delta * 12);

    // 7. Track Wall / Outer Boundary Soft Barrier Physics
    const maxBound = halfW + 6;
    if (closest.distanceToCenter > maxBound) {
      // Push back towards track center
      const toTrackX = closest.point.x - state.position.x;
      const toTrackZ = closest.point.z - state.position.z;
      const dist = Math.sqrt(toTrackX * toTrackX + toTrackZ * toTrackZ);
      if (dist > 0.01) {
        state.position.x += (toTrackX / dist) * (closest.distanceToCenter - maxBound) * 0.8;
        state.position.z += (toTrackZ / dist) * (closest.distanceToCenter - maxBound) * 0.8;
        state.speed *= 0.6; // Bump slowdown
        if (state.config.isPlayer) {
          soundEngine.playCollisionSound(0.5);
        }
      }
    }

    // 8. Kart-to-Kart Collisions
    this.handleKartCollisions(state, allRacers);

    // 9. Particle emissions for boost & exhaust
    if (state.boostTimer > 0) {
      const exhaustWorldPos = new THREE.Vector3();
      meshHandles.rootGroup.getWorldPosition(exhaustWorldPos);
      this.particles.emitBoostFlames(exhaustWorldPos, state.rotation.y);
    }

    // 10. Update Lap & Track Progress
    this.updateProgression(state);

    // 11. Sync Visual 3D Mesh
    this.syncMesh(state, meshHandles, delta);

    // 12. Audio Updates (for player)
    if (state.config.isPlayer) {
      soundEngine.updateEngine(
        state.speed / config.topSpeed,
        input.throttle,
        state.boostTimer > 0
      );
      soundEngine.updateDriftScreech(state.isDrifting, state.driftLevel, state.speed);
    }
  }

  private triggerDriftBoost(state: RacerState) {
    let boostDuration = 0.7;
    let multiplier = 1.35;

    if (state.driftLevel === 2) {
      boostDuration = 1.2;
      multiplier = 1.48;
    } else if (state.driftLevel === 3) {
      boostDuration = 1.7;
      multiplier = 1.62;
    }

    state.boostTimer = boostDuration;
    state.boostMultiplier = multiplier;
    state.speed = Math.max(state.speed, state.config.topSpeed * 1.15);

    if (state.config.isPlayer) {
      soundEngine.playBoostSound();
    }
  }

  public triggerStartBoost(state: RacerState) {
    state.boostTimer = 1.8;
    state.boostMultiplier = 1.45;
    state.speed = state.config.topSpeed * 1.2;
    if (state.config.isPlayer) {
      soundEngine.playBoostSound();
    }
  }

  private handleKartCollisions(state: RacerState, allRacers: RacerState[]) {
    const kartRadius = 1.35;

    for (const other of allRacers) {
      if (other.config.id === state.config.id) continue;

      const dx = state.position.x - other.position.x;
      const dz = state.position.z - other.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < kartRadius * 2 && dist > 0.001) {
        // Collision overlap resolution
        const overlap = kartRadius * 2 - dist;
        const nx = dx / dist;
        const nz = dz / dist;

        state.position.x += nx * overlap * 0.5;
        state.position.z += nz * overlap * 0.5;
        other.position.x -= nx * overlap * 0.5;
        other.position.z -= nz * overlap * 0.5;

        // Exchange some speed
        const avgSpeed = (state.speed + other.speed) * 0.48;
        state.speed = avgSpeed;
        other.speed = avgSpeed;

        if (state.config.isPlayer || other.config.isPlayer) {
          soundEngine.playCollisionSound(0.7);
        }
      }
    }
  }

  private updateProgression(state: RacerState) {
    const closest = this.track.getClosestTrackPoint(state.position.x, state.position.z);
    const totalPoints = this.track.trackPoints.length;
    const currentIndex = closest.index;

    // Checkpoint navigation
    const prevIndex = state.checkpointIndex;
    const forwardDiff = (currentIndex - prevIndex + totalPoints) % totalPoints;

    // Ensure forward progression
    if (forwardDiff > 0 && forwardDiff < totalPoints / 3) {
      state.checkpointIndex = currentIndex;
      state.splineProgress = currentIndex / totalPoints;

      // Lap completion detection (passing from near end of track to near start)
      if (prevIndex > totalPoints * 0.85 && currentIndex < totalPoints * 0.15) {
        state.currentLap += 1;
        state.lapTimes.push(state.currentLapTime);

        if (state.bestLapTime === null || state.currentLapTime < state.bestLapTime) {
          state.bestLapTime = state.currentLapTime;
        }

        if (state.config.isPlayer) {
          soundEngine.playLapChime(state.currentLap === 3);
        }

        state.currentLapTime = 0;
      }
    }

    // Total distance traveled metric for live ranking
    state.totalDistance = (state.currentLap - 1) * this.track.totalLength + closest.point.distance;
  }

  private respawnOnTrack(state: RacerState) {
    const closest = this.track.getClosestTrackPoint(state.position.x, state.position.z);
    state.position.x = closest.point.x;
    state.position.y = closest.point.y + 0.1;
    state.position.z = closest.point.z;

    // Face track tangent forward
    state.rotation.y = Math.atan2(closest.point.tangentX, closest.point.tangentZ);
    state.rotation.roll = 0;
    state.rotation.pitch = 0;
    state.speed = 0;
    state.angularVelocity = 0;
    state.isDrifting = false;
    state.driftLevel = 0;
    state.boostTimer = 0;
    state.invulnerableTimer = 1.5;
  }

  private syncMesh(state: RacerState, meshHandles: KartMeshHandles, delta: number) {
    const { rootGroup, bodyGroup, frontLeftWheel, frontRightWheel, rearLeftWheel, rearRightWheel, steeringWheel, driverHead } = meshHandles;

    // Root position & main yaw rotation
    rootGroup.position.set(state.position.x, state.position.y, state.position.z);
    rootGroup.rotation.y = state.rotation.y;

    // Body roll (drift lean) and pitch
    bodyGroup.rotation.z = state.rotation.roll;
    bodyGroup.rotation.x = state.rotation.pitch;

    // Wheels rotation (rolling with speed)
    const wheelRotSpeed = (state.speed / 0.3) * delta;
    frontLeftWheel.children[0].rotation.x += wheelRotSpeed;
    frontRightWheel.children[0].rotation.x += wheelRotSpeed;
    rearLeftWheel.children[0].rotation.x += wheelRotSpeed;
    rearRightWheel.children[0].rotation.x += wheelRotSpeed;

    // Front wheels steering angle
    const targetSteer = state.isDrifting
      ? state.driftDirection * 0.45
      : (state.angularVelocity / 2.5);
    frontLeftWheel.rotation.y = THREE.MathUtils.lerp(frontLeftWheel.rotation.y, targetSteer, delta * 15);
    frontRightWheel.rotation.y = THREE.MathUtils.lerp(frontRightWheel.rotation.y, targetSteer, delta * 15);

    // Steering wheel turning
    steeringWheel.rotation.z = -targetSteer * 1.8;

    // Driver head looks into turn
    driverHead.rotation.y = THREE.MathUtils.lerp(driverHead.rotation.y, targetSteer * 0.8, delta * 10);
  }
}
