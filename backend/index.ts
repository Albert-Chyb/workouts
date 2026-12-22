import { handleError } from "./src/shared/error-handler";
import { exerciseRoutes } from "./src/modules/exercises";
import { routineRoutes } from "./src/modules/routines";
import { progressRoutes } from "./src/modules/progress";
import { workoutRoutes } from "./src/modules/workouts";
import { createRouter } from "./src/shared/router";

const app = createRouter();
app.onError(handleError);
app.route("/exercises", exerciseRoutes);
app.route("/routines", routineRoutes);
app.route("/routines", progressRoutes);
app.route("/workouts", workoutRoutes);
app.doc("/openapi.json", {
  openapi: "3.1.0",
  info: { title: "Workouts", version: "1.0.0" },
});

export default app;
