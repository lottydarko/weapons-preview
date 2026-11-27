import * as THREE from 'three';
import { CollisionWorld, getRoadElevationAt, getTerrainHeight } from './mapData';
import { FpsRayTarget } from './fpsBridge';
import { worldEventBus } from './worldEventBus';
import {
  buildKitWeaponRig,
  type KitWeaponBuildOptions,
  type NormalizedKitWeaponRig,
} from './kitWeapons';

export type { KitWeaponBuildOptions, NormalizedKitWeaponRig };

/**
 * Shared Weapon Module (Standing Law: one definition — model, behavior, stats —
 * drawn from by both the player and armed enemies).
 */
export type SharedWeaponId = 'service_carbine' | 'full_auto_carbine' | 'pump_shotgun';

export const SHARED_WEAPON_IDS: readonly SharedWeaponId[] = [
  'service_carbine',
  'full_auto_carbine',
  'pump_shotgun',
] as const;

export interface SharedWeaponSpec {
  id: SharedWeaponId;
  label: string;
  damage: number;
  pellets: number;
  fireRateHz: number;
  burstCount: number;
  burstCooldownSec: number;
  sustainedFire: boolean;
  pumpCycleSec: number;
  rangeM: number;
  falloffStartM: number;
  falloffMinScale: number;
  playerSpreadRad: number;
  npcSpreadRad: number;
  magazineSize: number;
  reloadSec: number;
  loudRadiusM: number;
}

export const SHARED_WEAPON_SPECS: Record<SharedWeaponId, SharedWeaponSpec> = {
  service_carbine: {
    id: 'service_carbine',
    label: 'Service Carbine',
    damage: 18,
    pellets: 1,
    fireRateHz: 8.2,
    burstCount: 3,
    burstCooldownSec: 1.05,
    sustainedFire: false,
    pumpCycleSec: 0,
    rangeM: 78,
    falloffStartM: 0,
    falloffMinScale: 1.0,
    playerSpreadRad: 0.012,
    npcSpreadRad: 0.052,
    magazineSize: 30,
    reloadSec: 1.75,
    loudRadiusM: 54,
  },
  full_auto_carbine: {
    id: 'full_auto_carbine',
    label: 'Full-Auto Carbine',
    damage: 14,
    pellets: 1,
    fireRateHz: 11.0,
    burstCount: 40,
    burstCooldownSec: 0,
    sustainedFire: true,
    pumpCycleSec: 0,
    rangeM: 72,
    falloffStartM: 0,
    falloffMinScale: 1.0,
    playerSpreadRad: 0.024,
    npcSpreadRad: 0.075,
    magazineSize: 40,
    reloadSec: 2.1,
    loudRadiusM: 58,
  },
  pump_shotgun: {
    id: 'pump_shotgun',
    label: 'Pump Shotgun',
    damage: 9,
    pellets: 8,
    fireRateHz: 0.9,
    burstCount: 1,
    burstCooldownSec: 0,
    sustainedFire: false,
    pumpCycleSec: 1 / 0.9,
    rangeM: 48,
    falloffStartM: 25,
    falloffMinScale: 0.25,
    playerSpreadRad: 0.09,
    npcSpreadRad: 0.09,
    magazineSize: 6,
    reloadSec: 3.2,
    loudRadiusM: 68,
  },
};

/** Backwards-compatible canonical Service Carbine spec */
export const SHARED_WEAPON_SPEC: SharedWeaponSpec = SHARED_WEAPON_SPECS.service_carbine;

export function getSharedWeaponSpec(weaponId: SharedWeaponId = 'service_carbine'): SharedWeaponSpec {
  return SHARED_WEAPON_SPECS[weaponId] ?? SHARED_WEAPON_SPECS.service_carbine;
}

/**
 * Builds a canonical shared weapon mesh (oriented along +Z forward, grip near origin).
 * Uses exact high-craftsmanship kit weapon silhouettes (AK-74M / PP-41 Drum / VX-9 Shotgun)
 * for both the player FPS viewmodel and black enemy variations.
 */
export function createSharedWeaponMesh(
  scale = 1.0,
  weaponId: SharedWeaponId = 'service_carbine',
  options: KitWeaponBuildOptions = {}
): THREE.Group {
  const kitRig = buildKitWeaponRig(weaponId, options);
  const gun = kitRig.normalizedRoot;
  gun.userData.kitRig = kitRig;
  gun.userData.weaponId = weaponId;

  // Pre-compute resting handguard local position in normalizedRoot (pre-outer-scale) space
  // alignGroup has rotation.y = Math.PI, scale = 1.08, position = (0, 0.012, 0.026)
  const hg = kitRig.handguardAnchor.position;
  gun.userData.handguardLocalPos = new THREE.Vector3(
    -hg.x * 1.08,
    hg.y * 1.08 + 0.012,
    -hg.z * 1.08 + 0.026
  );

  // Default flashlight off unless explicitly switched on so bright courtyard stays clean
  kitRig.setFlashlightOn(false);

  if (scale !== 1.0) {
    gun.scale.setScalar(scale);
  }
  return gun;
}

export interface WeaponPelletHit {
  kind: 'world' | 'npc' | 'player';
  agentId?: string;
  point: THREE.Vector3;
  distance: number;
  damage: number;
}

export interface WeaponHitResult {
  hit: boolean;
  kind: 'none' | 'world' | 'npc' | 'player';
  agentId?: string;
  point: THREE.Vector3;
  distance: number;
  damage: number;
  /** Aggregated per-target hits (populated for multi-pellet weapons like pump_shotgun) */
  hits?: WeaponPelletHit[];
}

interface TracerEntry {
  mesh: THREE.Mesh;
  flash: THREE.Mesh;
  life: number;
  maxLife: number;
}

/**
 * Pooled tracer & muzzle flash FX manager shared across player and NPC shooters.
 */
export class SharedWeaponFxPool {
  public readonly root = new THREE.Group();
  private pool: TracerEntry[] = [];
  private cursor = 0;

  constructor(poolSize = 36) {
    const tracerGeo = new THREE.CylinderGeometry(0.014, 0.014, 1.0, 5);
    tracerGeo.rotateX(Math.PI * 0.5);
    const tracerMat = new THREE.MeshBasicMaterial({
      color: '#fde68a',
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    const flashGeo = new THREE.SphereGeometry(0.09, 6, 6);
    const flashMat = new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    for (let i = 0; i < poolSize; i++) {
      const mesh = new THREE.Mesh(tracerGeo, tracerMat);
      mesh.visible = false;
      const flash = new THREE.Mesh(flashGeo, flashMat);
      flash.visible = false;
      this.root.add(mesh, flash);
      this.pool.push({ mesh, flash, life: 0, maxLife: 0.09 });
    }
  }

  public spawnShot(start: THREE.Vector3, _end: THREE.Vector3, withFlash = true): void {
    const entry = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % this.pool.length;

    // Standing Law (WEAPONS-ADDENDUM-flash-led §0.5): NO visible bullet or tracer lines for anyone.
    entry.mesh.visible = false;

    if (withFlash) {
      entry.flash.position.copy(start);
      entry.flash.scale.setScalar(0.75 + Math.random() * 0.5);
      entry.flash.visible = true;
    } else {
      entry.flash.visible = false;
    }

    entry.life = 0.075;
    entry.maxLife = 0.075;
  }

  public update(dt: number): void {
    for (let i = 0; i < this.pool.length; i++) {
      const e = this.pool[i];
      if (e.life <= 0) continue;
      e.life -= dt;
      if (e.life <= 0) {
        e.mesh.visible = false;
        e.flash.visible = false;
      } else if (e.life < e.maxLife * 0.5) {
        e.flash.visible = false;
      }
    }
  }
}

const _ray = new THREE.Ray();
const _hitPt = new THREE.Vector3();
const _tmpDir = new THREE.Vector3();
const _pelletPt = new THREE.Vector3();

function computeFalloffDamage(spec: SharedWeaponSpec, distanceM: number): number {
  if (spec.falloffStartM <= 0 || distanceM <= spec.falloffStartM) {
    return spec.damage;
  }
  const span = Math.max(1, spec.rangeM - spec.falloffStartM);
  const t = THREE.MathUtils.clamp((distanceM - spec.falloffStartM) / span, 0, 1);
  const scale = THREE.MathUtils.lerp(1.0, spec.falloffMinScale, t);
  return Math.max(1, Math.round(spec.damage * scale));
}

/**
 * Shared raycast & event emission for any shot fired from the shared arsenal
 * (Service Carbine, Full-Auto Carbine, or 8-pellet Pump Shotgun with falloff past 25m).
 */
export function fireSharedWeapon(params: {
  origin: THREE.Vector3;
  muzzleWorld: THREE.Vector3;
  dir: THREE.Vector3;
  shooterKind: 'player' | 'gang' | 'killer' | 'shooter' | 'police';
  shooterId: string;
  spreadRad: number;
  rayTargets: FpsRayTarget[];
  collisionWorld?: CollisionWorld;
  playerHitBox?: THREE.Box3 | null;
  fxPool?: SharedWeaponFxPool;
  districtId?: string;
  onSound?: (distM: number) => void;
  listenerPos?: THREE.Vector3;
  weaponId?: SharedWeaponId;
}): WeaponHitResult {
  const {
    origin,
    muzzleWorld,
    dir,
    shooterKind,
    shooterId,
    spreadRad,
    rayTargets,
    collisionWorld,
    playerHitBox,
    fxPool,
    districtId,
    onSound,
    listenerPos,
    weaponId = 'service_carbine',
  } = params;

  const spec = getSharedWeaponSpec(weaponId);
  const pelletCount = Math.max(1, spec.pellets);
  const effectiveSpread = spreadRad > 0 ? spreadRad : spec.playerSpreadRad;

  let primaryKind: WeaponHitResult['kind'] = 'none';
  let primaryAgentId: string | undefined;
  let primaryDist = spec.rangeM;
  let primaryDamage = 0;
  const primaryPoint = new THREE.Vector3().copy(origin).addScaledVector(dir, spec.rangeM);

  const hitMap = pelletCount > 1 ? new Map<string, WeaponPelletHit>() : null;

  for (let p = 0; p < pelletCount; p++) {
    _tmpDir.copy(dir).normalize();
    if (effectiveSpread > 0) {
      // Uniform disk-like cone scatter for pellets and rifle spread
      const rx = (Math.random() - 0.5) * 2 * effectiveSpread;
      const ry = (Math.random() - 0.5) * 2 * effectiveSpread * (pelletCount > 1 ? 0.9 : 0.7);
      const rz = (Math.random() - 0.5) * 2 * effectiveSpread;
      _tmpDir.x += rx;
      _tmpDir.y += ry;
      _tmpDir.z += rz;
      _tmpDir.normalize();
    }

    _ray.origin.copy(origin);
    _ray.direction.copy(_tmpDir);

    let bestDist = spec.rangeM;
    let bestKind: WeaponHitResult['kind'] = 'none';
    let bestAgentId: string | undefined;
    _pelletPt.copy(origin).addScaledVector(_tmpDir, spec.rangeM);

    // 1. Test against provided ray targets (NPCs + world boxes)
    for (let i = 0; i < rayTargets.length; i++) {
      const t = rayTargets[i];
      if (t.id === shooterId || t.agentId === shooterId) continue;
      const res = _ray.intersectBox(t.bounds, _hitPt);
      if (!res) continue;
      const d = origin.distanceTo(res);
      if (d < bestDist && d > 0.25) {
        bestDist = d;
        bestKind = t.kind;
        bestAgentId = t.agentId;
        _pelletPt.copy(res);
      }
    }

    // 2. Test against player hitbox if shooter is an NPC
    if (shooterKind !== 'player' && playerHitBox) {
      const res = _ray.intersectBox(playerHitBox, _hitPt);
      if (res) {
        const d = origin.distanceTo(res);
        if (d < bestDist && d > 0.25) {
          bestDist = d;
          bestKind = 'player';
          bestAgentId = 'player';
          _pelletPt.copy(res);
        }
      }
    }

    // 3. Test ground plane / terrain height along ray if descending
    if (_tmpDir.y < -0.02) {
      const groundY = Math.max(getTerrainHeight(origin.x, origin.z), getRoadElevationAt(origin.x, origin.z));
      const tGround = (groundY - origin.y) / _tmpDir.y;
      if (tGround > 0.4 && tGround < bestDist) {
        bestDist = tGround;
        bestKind = 'world';
        bestAgentId = undefined;
        _pelletPt.copy(origin).addScaledVector(_tmpDir, tGround);
      }
    }

    // 4. Optional coarse static LOS clamp if no world target matched closer
    if (collisionWorld && bestKind === 'none') {
      const blocked = !collisionWorld.hasLineOfSight(origin.x, origin.z, _pelletPt.x, _pelletPt.z);
      if (blocked) {
        bestDist = Math.min(bestDist, 24);
        _pelletPt.copy(origin).addScaledVector(_tmpDir, bestDist);
        bestKind = 'world';
      }
    }

    fxPool?.spawnShot(muzzleWorld, _pelletPt, p === 0);

    const pelletDmg = computeFalloffDamage(spec, bestDist);

    if (hitMap) {
      if (bestKind !== 'none') {
        const key = `${bestKind}:${bestAgentId ?? 'world'}`;
        const existing = hitMap.get(key);
        if (existing) {
          existing.damage += pelletDmg;
          if (bestDist < existing.distance) {
            existing.distance = bestDist;
            existing.point.copy(_pelletPt);
          }
        } else {
          hitMap.set(key, {
            kind: bestKind,
            agentId: bestAgentId,
            point: _pelletPt.clone(),
            distance: bestDist,
            damage: pelletDmg,
          });
        }
      }
    } else {
      primaryKind = bestKind;
      primaryAgentId = bestAgentId;
      primaryDist = bestDist;
      primaryDamage = pelletDmg;
      primaryPoint.copy(_pelletPt);
    }
  }

  let hits: WeaponPelletHit[] | undefined;
  if (hitMap) {
    hits = Array.from(hitMap.values());
    // Prefer entity hits (player/npc) as primary summary result, summing all pellets that landed on it
    let chosen: WeaponPelletHit | null = null;
    for (let i = 0; i < hits.length; i++) {
      const h = hits[i];
      if (
        !chosen ||
        (chosen.kind === 'world' && h.kind !== 'world') ||
        (h.kind === chosen.kind && h.damage > chosen.damage)
      ) {
        chosen = h;
      }
    }
    if (chosen) {
      primaryKind = chosen.kind;
      primaryAgentId = chosen.agentId;
      primaryDist = chosen.distance;
      primaryDamage = chosen.damage;
      primaryPoint.copy(chosen.point);
    } else {
      primaryDamage = spec.damage;
    }
  }

  if (onSound) {
    const d = listenerPos ? listenerPos.distanceTo(origin) : 0;
    if (d < spec.loudRadiusM * 1.4) {
      onSound(d);
    }
  }

  worldEventBus.emit({
    type: 'gunfire',
    x: origin.x,
    y: origin.y,
    z: origin.z,
    shooterKind,
    loudRadius: spec.loudRadiusM,
    districtId,
  });

  return {
    hit: primaryKind !== 'none',
    kind: primaryKind,
    agentId: primaryAgentId,
    point: primaryPoint,
    distance: primaryDist,
    damage: primaryDamage,
    hits,
  };
}
