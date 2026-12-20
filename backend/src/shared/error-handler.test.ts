import { expect, test } from "bun:test";
import { BadRequestError, ConflictError, NotFoundError } from "./errors";
import { handleError } from "./error-handler";
import { createRouter } from "./router";

for (const [BaseError, status] of [
  [BadRequestError, 400],
  [NotFoundError, 404],
  [ConflictError, 409],
] as const) {
  test(`maps module subclasses of ${BaseError.name} to ${status}`, async () => {
    class ModuleError extends BaseError {}
    const app = createRouter();
    app.onError(handleError);
    const routes = createRouter();
    routes.get("/", () => {
      throw new ModuleError("Public message", { cause: new Error("private") });
    });
    app.route("/module", routes);

    const response = await app.request("/module");
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ message: "Public message" });
  });
}
