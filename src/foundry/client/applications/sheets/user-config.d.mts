import type { DeepPartial, Identity } from "#utils";
import type ApplicationV2 from "../api/application.d.mts";
import type DocumentSheetV2 from "../api/document-sheet.d.mts";
import type HandlebarsApplicationMixin from "../api/handlebars-application.d.mts";
import type { DataField } from "#common/data/fields.d.mts";

declare module "#configuration" {
  namespace Hooks {
    interface ApplicationV2Config {
      UserConfig: UserConfig.Any;
    }
  }
}

/**
 * The User configuration application.
 */
declare class UserConfig<
  RenderContext extends object = UserConfig.RenderContext,
  Configuration extends UserConfig.Configuration = UserConfig.Configuration,
  RenderOptions extends UserConfig.RenderOptions = UserConfig.RenderOptions,
> extends HandlebarsApplicationMixin(DocumentSheetV2)<
  User.Implementation,
  RenderContext,
  Configuration,
  RenderOptions
> {
  static override DEFAULT_OPTIONS: DocumentSheetV2.DefaultOptions;

  static override PARTS: Record<string, HandlebarsApplicationMixin.HandlebarsTemplatePart>;

  get title(): string;

  protected override _prepareContext(options: DeepPartial<RenderOptions>): Promise<RenderContext>;

  /**
   * @remarks Added in v14.370 with the password controls of the User Configuration dialog.
   */
  protected override _onChangeForm(formConfig: ApplicationV2.FormConfiguration, event: Event): void;

  /**
   * @remarks Added in v14.370. Converts the password controls into the submit data: a wipe sets
   * `password` to `""` and `options.diff` to `false`, an empty password is dropped, and a non-Gamemaster
   * password change sets `options.currentPassword`.
   */
  protected override _processSubmitData(
    event: SubmitEvent,
    form: HTMLFormElement,
    formData: foundry.applications.ux.FormDataExtended,
    options?: unknown,
  ): Promise<DocumentSheetV2.ProcessSubmitDataResult>;

  /**
   * @privateRemarks Prevents duck typing
   */
  #private: true;
}

declare namespace UserConfig {
  interface Any extends AnyUserConfig {}
  interface AnyConstructor extends Identity<typeof AnyUserConfig> {}

  interface RenderContext
    extends HandlebarsApplicationMixin.RenderContext, DocumentSheetV2.RenderContext<User.Implementation> {
    user: User.Implementation;
    source: foundry.documents.BaseUser.Source;
    fields: foundry.documents.BaseUser.Schema;
    characterWidget: DataField.CustomFormGroup;
  }

  interface Configuration
    extends HandlebarsApplicationMixin.Configuration, DocumentSheetV2.Configuration<User.Implementation> {}

  interface RenderOptions extends HandlebarsApplicationMixin.RenderOptions, DocumentSheetV2.RenderOptions {}
}

declare abstract class AnyUserConfig extends UserConfig<object, UserConfig.Configuration, UserConfig.RenderOptions> {
  constructor(...args: never);
}

export default UserConfig;
