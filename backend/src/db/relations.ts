import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
  exercises: {
    routineExercises: r.many.routineExercises(),
    workoutExercises: r.many.workoutExercises(),
    setProgress: r.many.routineExerciseSetProgress(),
  },
  routines: {
    exercises: r.many.routineExercises(),
    workouts: r.many.workouts(),
    setProgress: r.many.routineExerciseSetProgress(),
  },
  routineExercises: {
    routine: r.one.routines({
      from: r.routineExercises.routineId,
      to: r.routines.id,
      optional: false,
    }),
    exercise: r.one.exercises({
      from: r.routineExercises.exerciseId,
      to: r.exercises.id,
      optional: false,
    }),
    sets: r.many.routineExerciseSets(),
  },
  routineExerciseSets: {
    routineExercise: r.one.routineExercises({
      from: [r.routineExerciseSets.routineId, r.routineExerciseSets.exerciseId],
      to: [r.routineExercises.routineId, r.routineExercises.exerciseId],
      optional: false,
    }),
  },
  routineExerciseSetProgress: {
    routine: r.one.routines({
      from: r.routineExerciseSetProgress.routineId,
      to: r.routines.id,
      optional: false,
    }),
    exercise: r.one.exercises({
      from: r.routineExerciseSetProgress.exerciseId,
      to: r.exercises.id,
      optional: false,
    }),
  },
  workouts: {
    routine: r.one.routines({
      from: r.workouts.routineId,
      to: r.routines.id,
    }),
    exercises: r.many.workoutExercises(),
  },
  workoutExercises: {
    workout: r.one.workouts({
      from: r.workoutExercises.workoutId,
      to: r.workouts.id,
      optional: false,
    }),
    exercise: r.one.exercises({
      from: r.workoutExercises.exerciseId,
      to: r.exercises.id,
      optional: false,
    }),
    sets: r.many.workoutExerciseSets(),
  },
  workoutExerciseSets: {
    workoutExercise: r.one.workoutExercises({
      from: [r.workoutExerciseSets.workoutId, r.workoutExerciseSets.exerciseId],
      to: [r.workoutExercises.workoutId, r.workoutExercises.exerciseId],
      optional: false,
    }),
  },
}));
