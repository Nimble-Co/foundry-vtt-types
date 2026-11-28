import type { FixedInstanceType, Identity, InexactPartial, Override, RequiredProps } from "#utils";
import type BaseEffectSource from "./base-effect-source.d.mts";
import type PointEffectSourceMixin from "./point-effect-source.d.mts";
import type { Canvas } from "#client/canvas/_module.d.mts";
import type { ClockwiseSweepPolygon } from "#client/canvas/geometry/_module.d.mts";

/**
 * A specialized subclass of the BaseEffectSource which describes a point-based source of sound.
 */
declare class PointSoundSource<
  SourceData extends PointSoundSource.SourceData = PointSoundSource.SourceData,
  SourceShape extends ClockwiseSweepPolygon = PointSoundSource.ImplementationPolygon,
> extends PointEffectSourceMixin(BaseEffectSource)<SourceData, SourceShape> {
  static override sourceType: "sound";

  /**
   * @remarks See {@linkcode PointEffectSourceMixin.AnyMixedConstructor.defaultData | PointEffectSourceMixin.defaultData}
   * @privateRemarks Fake override to allow merging to this interface but not its parents
   */
  static override defaultData: PointSoundSource.SourceData;

  /**
   * The Sound instance which this source drives.
   * @defaultValue `null`
   * @remarks Added in v14.368. Acquired lazily by
   * {@link PointSoundSource.sync | `sync`}, so it stays `null` until playback is first required.
   */
  sound: foundry.audio.Sound | null;

  /** @privateRemarks Fake override to remove `number[]` */
  override shape: SourceShape | undefined;

  /** @privateRemarks Fake override to specify Initialized return type */
  override initialize(
    data?: InexactPartial<SourceData>,
    options?: BaseEffectSource.InitializeOptions,
  ): PointSoundSource.Initialized<SourceData, SourceShape>;

  override get effectsCollection(): Collection<this>;

  /**
   * Update the set of effects which are applied to the managed Sound.
   * @remarks Added in v14.368. Falls back to the base effect when a muffled one is not configured.
   * Throws if {@link PointSoundSource.sound | `sound`} is `null`.
   */
  // options: not null (destructured)
  applyEffects(options?: PointSoundSource.ApplyEffectsOptions): void;

  /** @remarks Added in v14.368. Releases the managed Sound after the `super` call. */
  protected override _destroy(): void;

  /**
   * @remarks Added in v14.368. Releases a Sound which no longer matches the configured audio path, so
   * that a new one is acquired on the next {@link PointSoundSource.sync | `sync`}.
   */
  protected override _initialize(data: Partial<SourceData>): void;

  /**
   * Discard prepared effect nodes so that they are rebuilt from current source data.
   * @remarks Added in v14.368.
   */
  resetEffects(): void;

  /**
   * Toggle playback of the Sound driven by this source, adjusting its volume and effects.
   * @param isAudible - Should the sound be playing?
   * @param volume    - The target playback volume
   * @returns A promise which resolves once playback is synchronized
   * @remarks Added in v14.368. Was on
   * {@linkcode foundry.canvas.placeables.AmbientSound | AmbientSound} before then.
   */
  // options: not null (destructured)
  sync(isAudible: boolean, volume: number, options?: PointSoundSource.SyncOptions): Promise<void>;

  override _getPolygonConfiguration(): PointSoundSource.PolygonConfig;

  /**
   * Get the effective volume at which an AmbientSound source should be played for a certain listener.
   */
  getVolumeMultiplier(listener: Canvas.ElevatedPoint, options?: PointSoundSource.GetVolumeMultiplierOptions): number;

  /**
   * Get the effective volume at which an AmbientSound source should be played for a certain listener.
   * @deprecated "PointSoundSource#getVolumeMultiplier({@linkcode Canvas.Point | Point}) has been deprecated in favor of
   * PointSoundSource#getVolumeMultiplier({@linkcode Canvas.ElevatedPoint | ElevatedPoint})." (since v13, until v15)
   */
  getVolumeMultiplier(listener: Canvas.Point, options?: PointSoundSource.GetVolumeMultiplierOptions): number;
}

declare namespace PointSoundSource {
  /** @deprecated There should only be a single implementation of this class in use at one time, use {@linkcode Implementation} instead */
  type Any = Internal.Any;

  /** @deprecated There should only be a single implementation of this class in use at one time, use {@linkcode ImplementationClass} instead */
  type AnyConstructor = Internal.AnyConstructor;

  namespace Internal {
    interface Any extends AnyPointSoundSource {}
    interface AnyConstructor extends Identity<typeof AnyPointSoundSource> {}
  }

  type Initialized<
    SourceData extends PointSoundSource.SourceData = PointSoundSource.SourceData,
    SourceShape extends ClockwiseSweepPolygon = PointSoundSource.ImplementationPolygon,
  > = Override<
    PointSoundSource<SourceData, SourceShape>,
    {
      /**
       * The geometric shape of the effect source which is generated later.
       * @remarks This is the initialized type, the shape has been generated if you're accessing this
       */
      shape: SourceShape;
    }
  >;

  /** @internal */
  type _GetVolumeMultiplierOptions = InexactPartial<{
    /** @defaultValue `true` */
    easing: boolean;
  }>;

  interface GetVolumeMultiplierOptions extends _GetVolumeMultiplierOptions {}

  /** @internal */
  type _ApplyEffectsOptions = InexactPartial<{
    /**
     * Is the sound currently muffled?
     * @defaultValue `false`
     */
    muffled: boolean;
  }>;

  interface ApplyEffectsOptions extends _ApplyEffectsOptions {}

  /** @internal */
  type _SyncOptions = InexactPartial<{
    /**
     * Duration of volume transitions in milliseconds
     * @defaultValue `250`
     */
    fade: number;

    /**
     * Is the sound currently muffled?
     * @defaultValue `false`
     */
    muffled: boolean;
  }>;

  interface SyncOptions extends _SyncOptions {}

  interface SourceData extends PointEffectSourceMixin.MixedSourceData {
    /**
     * The audio path which this source plays.
     * @defaultValue `null`
     * @remarks Added in v14.368.
     */
    path: string | null;

    /**
     * The volume at which the sound plays.
     * @defaultValue `1`
     * @remarks Added in v14.368.
     */
    volume: number;

    /**
     * Is the volume eased by distance from the listener?
     * @defaultValue `true`
     * @remarks Added in v14.368.
     */
    easing: boolean;

    /**
     * The effect configurations which this source applies to its Sound.
     * @defaultValue `{base: {}, muffled: {}}`
     * @remarks Added in v14.368.
     */
    effects: {
      base: foundry.audio.Sound.EffectConfig;
      muffled: foundry.audio.Sound.EffectConfig;
    };
  }

  interface PolygonConfig extends RequiredProps<PointEffectSourceMixin.PolygonConfig, "useThreshold"> {}

  interface ImplementationClass extends Identity<CONFIG["Canvas"]["soundSourceClass"]> {}
  interface Implementation extends FixedInstanceType<ImplementationClass> {}

  interface ImplementationPolygonClass extends Identity<CONFIG["Canvas"]["polygonBackends"]["sound"]> {}
  interface ImplementationPolygon extends FixedInstanceType<ImplementationPolygonClass> {}
}

export default PointSoundSource;

declare abstract class AnyPointSoundSource extends PointSoundSource<
  PointSoundSource.SourceData,
  ClockwiseSweepPolygon
> {
  constructor(...args: never);
}
