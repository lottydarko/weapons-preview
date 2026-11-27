# WEAPONS ADDENDUM 2 — Arsenal Expansion (Lotty, Nov 27, 2026)

Owner's ruling: add a SHOTGUN and a FULL-AUTO as the PLAYER's weapons first — then vary them for enemies, same variation law as the carbine (Addendum §0). Nothing starts from scratch: both new guns join the shared system in sharedWeapon.ts, one definition per weapon for player and NPCs alike.

## Phase order
Build AFTER the carbine work in the same app session. Files newly in scope for this addendum: sharedWeapon.ts and fpsWeaponView.ts (they were reference-only for the base brief; this addendum authorizes editing them).

## 1. Full-auto carbine (player weapon)
- A variation of the service carbine, not a new design: same receiver family, longer magazine, sustained fire.
- Spec (new entry beside SHARED_WEAPON_SPEC): damage 14/round, fireRateHz 11 sustained (no burst pause), magSize 40, reloadSec 2.1, npcSpreadRad 0.075, loudRadius in the carbine family.
- Mesh: createSharedWeaponMesh family — a full-auto variant builder reusing the carbine's parts with the longer mag and furniture changes.

## 2. Pump shotgun (player weapon)
- New shared definition: 8 pellets × 9 damage per shot, cycle ~0.9 Hz (pump), magSize 6 shells, reloadSec 3.2 (or per-shell if the reload system allows cleanly), pellet spread cone ~0.09 rad, strong damage falloff past ~25 m, loud.
- Mesh: procedural pump shotgun in the same build style as the carbine (shared materials); pump animation couples to the shot cycle like the carbine's recoil couples to fire.

## 3. Player access
- The player can equip all three: weapon switching (keys 1 / 2 / 3) in fpsWeaponView, each weapon rendering through its shared mesh. No new inventory system — a simple equip switch is the scope.

## 4. Enemy variations (variation law applies to each)
- Every weapon above gets its enemy variation: black finish (NPC material clones), red LED with the power-up ramp (Addendum §1–2: muzzle flash + LED glow), NPC handling/animation states from the base brief.
- Assignment by class, data-driven: guards → carbine; mob enforcers → full-auto; heavy/brute classes → shotgun. (Defaults; keep the table in one place in code.)

## Proof owed
- Stills: player view of all three weapons; enemy holding each variation with LED at fire state.
- Frame cost re-check with 40 armed NPCs across the three variations.
- Three-line report per weapon: spec values used, files touched, cost.
