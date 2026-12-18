import { exerciseRoutes } from "./src/modules/exercises";
import { routineRoutes } from "./src/modules/routines";
import { createRouter } from "./src/shared/router";

const app = createRouter();
app.route("/exercises", exerciseRoutes);
app.route("/routines", routineRoutes);
app.doc("/openapi.json", {
  openapi: "3.1.0",
  info: { title: "Workouts", version: "1.0.0" },
});

export default app;
