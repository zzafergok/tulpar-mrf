export class AppError extends Error {
  readonly code: string;
  readonly i18nKey: string;
  override readonly cause?: unknown;

  constructor(params: { message: string; code: string; i18nKey: string; cause?: unknown }) {
    super(params.message);
    this.name = 'AppError';
    this.code = params.code;
    this.i18nKey = params.i18nKey;
    this.cause = params.cause;
  }
}
