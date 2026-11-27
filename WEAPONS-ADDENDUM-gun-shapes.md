# WEAPONS ADDENDUM — Gun Shapes (Lotty, Nov 27, 2026)

Owner critique of the current arsenal build, from the player view: "the guns don't exactly match the shapes for the enemies that the player has, nor the amount of lights… like every gun is just the same blocky preset with the correct fire rates." His ruling: "we can punch them up separately" — a dedicated shape pass, separate from the systems work.

## The three fixes
1. **SHAPE MATCH.** The enemy variations must match the player's gun shapes — same silhouette family, same proportions. The variation law sharpens: an enemy carbine is the player's carbine (black finish + red program), not a different blocky gun that merely shares stats.
2. **LIGHT PARITY.** The amount of lights must match too: the enemy fixture layout = the original's LED layout, same count, same placement — only the color and program differ (red loading lights on the enemy side; the player's own colors on his). No extra lights, no missing lights.
3. **DISTINCT SILHOUETTES PER WEAPON.** Carbine, full-auto, and shotgun may not be one blocky preset with three fire rates. Each weapon gets its own readable shape: the shotgun reads as a shotgun at a glance (barrel, pump, tube), the full-auto reads as the carbine's heavier sustained-fire sibling, the carbine stays the reference shape. Stats were already right; the shapes must now say the same thing the numbers do.

## Reference of record for "our gun" — THE FPS KIT (Lotty correction, Nov 27, 2026)
His words: "those are just not the weapons I designed in completion from my fps kit" — the kit with the hands engine, taken here JUST FOR WEAPONS. The completed designs of record are the kit's weapon modules, copied into this pack at `kit-reference/`: futuristicGun.ts, pistol.ts, russianWeapons.ts, sword.ts, flashlight.ts, playerKit.ts (source: the kit in the Scene One export src/fps/). The player's guns ARE these designs — their shapes and their LED layouts (the kit guns are where the existing multi-color LED system lives) are the standard. The procedural service carbine is a stand-in preset; the pass ports the kit weapons in as the player arsenal and varies THEM for the enemy side (shape match + light parity then hold by construction). The cover gun (Vigoney's rune-etched retrofuturistic shotgun) stays flavor reference, not the spec.

## Scope note
This is a punch-up pass, separate from the join and the archetype animation work — it can run as its own follow-up order in the preview session, and its results feed the production agy weapons build the same way.
