/**
 * Shape returned by FastAPI's exception handlers in `app/api/exception_handlers.py`.
 */
export interface ApiErrorBody {
  detail: string;
  code?: string;
}
