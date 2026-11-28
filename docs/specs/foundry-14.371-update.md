# Spec — Update the types to Foundry VTT 14.371

Status: complete. Local spec. There is no GitHub issue for this work.

This document uses ASD-STE100 Simplified Technical English, as CONTEXT.md requires.

---

## Problem Statement

The package declared types for Foundry VTT build 14.367. Foundry released build 14.371. Four builds of
changes were not in the type surface.

A consumer who runs Foundry 14.371 got wrong types. The types had three defects:

- A member that a build between 14.368 and 14.371 added was absent. The consumer got an error for
  correct code.
- A member that one of these builds removed was still declared. The consumer wrote code that fails at
  run time.
- A signature that one of these builds changed was stale. The consumer passed the wrong arguments.

The release notes do not show all of the changes. A source comparison found changes that no release
note records, for example the new `ExtendedNumberField`, the `_state` parameter that `DataModel.migrateData`
lost, and the split of `CanvasTransformMixin` into its own file.

## Solution

Update the declarations to agree with the Foundry source of build 14.371.

The result is a type surface that agrees with the 14.371 run time. The three CI gates stay green.

## Implementation Decisions

### Source of truth

Build 14.371 source is at `~/foundry/v14`. Build 14.363 source is at `~/foundry/363`. Both trees are in
this WSL instance.

There is no snapshot of build 14.367. The comparison therefore ran from 14.363 to 14.371, and the type
repository, which was already at 14.367, gave the filter. Each candidate was then compared against the
14.363 source. A candidate that 14.363 already holds is a gap that predates this work, not work for this
update. The last section of this document lists these gaps.

### How the work was found

Three machine comparisons of the two source trees, then a read of each candidate:

1. A declaration-surface comparison. It lists each class, function, member and accessor of a file, and
   reports a member that one build adds, a member that one build removes, and a signature that changes.
   It found 331 changed files and 113 files with a possible type change.
2. A schema comparison. It reports a change to a `defineSchema` return.
3. A typedef comparison. It reports a change to a `@typedef` or a `@callback`.

Two lessons came from this method. The first extractor read only 2-space indentation, so each member of
a mixin class was invisible; the fix was to read 2 or 4 spaces and to reject the JavaScript keywords.
The second lesson is that a brace-style change in the Foundry source (for example `{ x }` to `{x}`)
reports as a signature change. A normalized comparison of the signature line separates these from a
real change.

### Buckets of work

**Bucket A — `ExtendedNumberField`.** Build 14.368 adds a `NumberField` subclass with an `extension`
option. The field maps a source `null` to a positive or a negative infinity at initialization. Five
schemas use it: `Level#elevation.bottom` and `#top`, `RegionDocument#elevation.bottom` and `#top`,
`TokenDocument#sight.range` and the detection mode range, `ActiveEffect#duration.value`, and
`TerrainData#difficulty`.

The initialized type is therefore `number`, not `number | null`. This broke four type tests. The tests
were corrected, because the types are correct and the tests stated the old behaviour.

**Bucket B — `ClientDocument.createOrReplaceDocuments`.** Build 14.369 adds this static method to the
client document mixin. A static of a mixin cannot read the class type parameters. The repository pattern
for that problem is a `never` parameter with a per-document override, which would need 35 overrides.

Decision: use a this-typed static with the name-based helpers.

```ts
static createOrReplaceDocuments<ThisType extends Document.Internal.Constructor>(
  this: ThisType,
  data?: readonly AnyObject[],
  operation?: ClientDocument.CreateOrReplaceDocumentsOperation,
): Promise<{
  created: Document.StoredForName<Document.NameFor<ThisType>>[];
  replaced: Document.StoredForName<Document.NameFor<ThisType>>[];
}>;
```

A call on `Actor.implementation` gives `Actor.Stored[]`, and the same holds for `Item` and for
`ActiveEffect`. The type test records this.

**Bucket C — the door mesh.** Build 14.371 rebuilds the door animation. `DoorMesh` gets ten new
members, `animate` returns a `Promise<boolean>`, and `ConstructorOptions` no longer holds the animation
options. `CONFIG.Wall.doorMeshClass` is the new class hook.

**Bucket D — the sound subsystem.** Build 14.370 moves the sound management from the `AmbientSound`
placeable to `PointSoundSource`. The source gets `sound`, `applyEffects`, `resetEffects`, `sync`, and new
schema members. `Sound.EffectConfig` is a new type. `AmbientSound#sound` initializes to `null`, so it is
never `undefined`.

**Bucket E — the VFX subsystem.** `VFXBasePathPoint` becomes `VFXPosition`. The old name stays as a
deprecated alias. `VFXPathOptions` is new, and the `VFXPath` constructor takes it. Three new files hold
`VFXPositionField`, `VFXReferencePositionField` and the spline path.

**Bucket F — new files.** Build 14.368 to 14.371 adds eight source files and removes none. Each one has a
full declaration:

| File                                                        | Content                                                            |
| ----------------------------------------------------------- | ------------------------------------------------------------------ |
| `client/applications/elements/autocomplete-tags.mjs`        | the autocomplete tags custom element                               |
| `client/applications/ui/_types.mjs`                         | the notification typedefs                                          |
| `client/applications/ux/_types.mjs`                         | the UX typedefs                                                    |
| `client/canvas/extensions/ellipse-extension.mjs`            | `PIXI.Ellipse.approximateVertexDensity`                            |
| `client/canvas/primary/canvas-transform-mixin.mjs`          | the canvas transform mixin, moved out of the primary canvas object |
| `client/canvas/vfx/fields/vfx-position-field.mjs`           | the VFX position field                                             |
| `client/canvas/vfx/fields/vfx-reference-position-field.mjs` | the VFX reference position field                                   |
| `client/canvas/vfx/paths/vfx-spline-path.mjs`               | the spline path                                                    |

**Bucket G — the signature changes.** A normalized comparison of each signature line found 23 real
changes. Each one is applied, or recorded as already correct from the 14.367 work:

- `DialogV2._handleQuery` takes a query context with the querying `User`.
- `DialogV2.prompt` labels its button with the key `COMMON.Confirm`, and the `no` button of
  `DialogV2.confirm` is a `"button"` type. The `Yes` and `No` literals were corrected to the real keys at
  the same time, because they named a value that the run time never gives.
- `foundry.utils.cleanHTML` takes an options object with the authoring `User`.
- `Canvas#draw` takes the scene view options.
- `ChatBubbles#say` takes the broadcasting `User`.
- `ClientDocument#onEmbed`, `TypeDataModel#onEmbed` and `RollTable#onEmbed` take an options object with
  an `AbortSignal`.
- `Macro#execute` takes an options object with `promptApproval`.
- `Token._onControl` takes `switchView`.
- `PlaceablesLayer#_createPreview` takes `createOptions` and `renderOptions`.
- `ParticleGenerator` accepts a container name or `null` for its `container` option.
- `FormInputConfig` takes `autocomplete`, which `setInputAttributes` applies.
- `SceneManager#_loadTextures` is async.
- `DataModel.migrateData` loses its third parameter. The repository never declared it, so no change was
  needed.

**Bucket H — the removals.** These members are gone from the 14.371 run time and are removed from the
types: `_createDragShapeData` on the lighting, sounds and tiles layers;
`ActiveEffectConfig#_attachFrameListeners`; `WorldConfig#_onChangeForm`; the code mirror sheet part-state
methods; `CoinTerm#roll` and `#mapRandomFace`; `FateDie#mapRandomFace`; and `BaseMacro.getUserLevel` with
its specific `_preCreate`.

This is a breaking change for a consumer that calls one of these members.

**Bucket I — the configuration and the hooks.** `CONFIG.Region.templateModeConfig`,
`CONFIG.Wall.doorMeshClass`, and the hooks `soundsRefresh`, `initializeSoundSources` and
`createTokenMesh`. The second parameter of `updateWorldTime` is `deltaTime`.

### Rules for the change

Mirror the Foundry source. Delete a member that build 14.371 removed. Keep Foundry source member order.

Do not declare a module-private function. Build 14.371 adds `isTrustedIframe`, `validateSandbox` and
`ControlsLayer.#constrainPanToScene`, and none of them is exported.

Do not declare an override that holds no type information. `JournalEntryPageVideoSheet` and the placeable
palette mixin add an override with the signature of the base. The declaration file of each one states
that it models only the members that the class adds, so these overrides stay undeclared.

Record a gap that predates build 14.363. Do not correct it, so that the review diff holds only the work
of this update. Two gaps are an exception, because the file was already open for a 14.368 to 14.371
change: `TerrainData.Schema.difficulty` and `Game#configureUI`.

### Version and documents

The package version is 14.371.0. CONTEXT.md section 4 names build 14.371 as the reference build.

There is no git tag. The user controls the release.

## Testing Decisions

The package ships no JavaScript, so the test seam is the type checker. The three gates are the only seam
this work uses.

Nine test files changed. Four of them state a type that this update corrected
(`ExtendedNumberField`, the particle generator container, the door mesh animation return, the ambient
sound field, and the async scene manager method). Five hold new assertions.

A new member gets a type test only where a test file already exists, so that the diff stays
proportionate.

### Review findings

A review of the pull request raised ten findings. Seven were valid and are corrected:

- `ParticleGenerator#container` is a resolved `PIXI.Container`, and only the constructor configuration
  takes a name or `null`. The first version of this work widened the instance property, which was wrong.
  The run time resolves a name against `canvas`, falls back to `canvas.primary`, and throws a
  `TypeError` for anything else.
- `PartState` gains `scrollSnapshots`, which build 14.371 adds. The interface was also missing `details`,
  and the first member of each `scrollPositions` entry is a CSS selector, not an element.
- `BasePlaceableHUD#_capturePaletteScrollPositions` takes a `PartState`, not an `AnyObject`, so that a
  HUD subclass can forward the state of its own `_preSyncPartState` without a cast.
- `Token.CreateMeshConfig.meshOptions` is an `AnyMutableObject`, because a listener of the
  `createTokenMesh` hook sets one option on the record it receives.
- `Token#control` takes the Token control options, so that `switchView` reaches the public call and not
  only the protected hook. `Wall#control` is the precedent.
- `AnyDoorMesh` extends `DoorMesh`, so the class that `CONFIG.Wall.doorMeshClass` holds keeps its
  members. Each sibling `Any*` class already extends its concrete class.
- `CompendiumCollection#toggleLockDialog` takes an options type whose `buttons` is optional, because the
  method supplies its own buttons and merges the caller's options over them.

Two further gaps came out of these findings and are corrected as well, because both are 14.371
additions: the `proxyHops` and `externalAdminAuth` fields of `ApplicationConfiguration.Schema`, and the
`required: true` that 14.371 adds to its `cssTheme` field.

Three findings are declined. The last section records each one: the teleport token schema, the
source-phase return of `clean` and `getInitialValue`, and the angle convention of
`PIXI.Circle#pointsForArc`.

### Result

| Gate                                     | Result                               |
| ---------------------------------------- | ------------------------------------ |
| `npm run typecheck`                      | pass                                 |
| `npm run lint`                           | pass, with Prettier clean            |
| `npm run test-types`                     | 533 files, 463 tests, no type errors |
| `tsgo --project tsconfig.all.json`       | pass                                 |
| `tsc --exactOptionalPropertyTypes false` | pass                                 |

## Out of Scope

- The public scripts tree.
- A git tag and a release.
- The items in `docs/agents/todo.md`.
- A refactor of a type that build 14.371 did not change.
- Any new extension point in the configuration directory.
- A comparison against any build after 14.371.

## Gaps that predate build 14.363

These defects are real, but they are not the work of this update. Each one was found by the comparison
and confirmed against the 14.363 source. A later session can correct them.

**Absent declarations**

- `DataField#_validateRecursive` and its eight overrides are absent from the fields module.
- `DocumentCollection#importDocument` is absent from the base types. The 14.369 note that makes its
  `options` parameter optional therefore cannot apply.
- `CalendarData#onUpdateWorldTime` is absent.
- `FormInputConfig.named` is absent.
- `ApplicationConfiguration.Schema` is missing `tempDir`. The `unixSocket` field was missing too, and
  this work added it, because the new `validateJoint` reads it.
- `foundry.applications.ux.Autocomplete` and `FilterMenu` have no declaration file. `CONFIG.ux.FilterMenu`
  is a real 14.371 addition and is blocked on this.

**Files with no declaration at all**

- `client/applications/apps/formula-editor.mjs`
- `client/applications/sidebar/filters/ambient-light-filter.mjs`
- `client/applications/sidebar/filters/placeable-filter.mjs`
- `client/applications/sidebar/filters/tile-filter.mjs`
- `client/applications/sidebar/tabs/placeable-tab.mjs`
- `client/applications/sidebar/tabs/region-tab.mjs`
- `client/applications/ux/filter-menu.mjs`

**Wrong or narrow declarations**

- `constants` `ALLOWED_HTML_ATTRIBUTES` is missing the `formula-input` entry.
- The teleport token behaviour schema is a 14.363-era stub. It declares `destination` and `choice` only.
  The run time holds `destinations` (a set field of relative Region UUIDs), `placement`, `snap`,
  `choice`, `revealed`, `dialog` and `transition`. The `migrateData` that this work added shims the
  `destination` name, so the shim and the schema disagree. The whole schema needs authoring, with its
  own type tests, so it does not belong in this update. The same file types the `_confirmQuery` data
  with a `token` key; the run time destructures `tokenUuid`.
- `Scene#activate` and `Scene#pullUsers` take no options. The run time takes `viewOptions`, `pullUsers`,
  `updateData` and `updateOptions` on `activate`, and `viewOptions` on `pullUsers`.
- `Token.ControlOptions.pan` is a `boolean`. The run time also accepts a token panning options object.
- The second parameter of `Notifications#update` is required. The run time gives it a default.
- `JournalEntryPageVideoSheet` has an empty class body, so a new override is not mirrored there.
- `DataField#clean` and `DataField#getInitialValue` return `InitializedType`. The run time can return
  `null` or `undefined` from either one. The `TODO` at `src/foundry/common/data/fields.d.mts:216` owns
  this imprecision. `ExtendedNumberField` shows it most clearly, because its `InitializedType` excludes
  `null` on purpose while a cleaned source value keeps it. A narrower return on that one subclass would
  break the subtype relation with `NumberField`, so the fix belongs on the base. The `PersistedType` of
  the field already states that a stored value can be `null`.
- `PIXI.Circle#pointsForArc` documents an angle convention that its own run time does not use. The
  ellipse method has the same text, and this work added a remark there. The circle text is untouched.
- `ApplicationConfiguration.Schema` carries `label` and `hint` options, and a `_validatePort` static,
  that the `common/config.mjs` source does not have. The `port` options also disagree with that source.

## Further Notes

The weight of the work is not even. Build 14.370 and build 14.371 hold most of the change. Build 14.368
adds `ExtendedNumberField`, which touches five schemas and four type tests.

One risk is known. The comparison classified a file by its signature signal. A file with no signal stayed
unread. If a defect report arrives later for a member that this work did not touch, the unread set is the
first place to look.
