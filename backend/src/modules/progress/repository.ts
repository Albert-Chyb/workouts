import { database } from "../../db/database";
import { setProgressPublicFields, type SetProgress } from "./schemas";

export function listProgress(
  routineId: number,
  exerciseIds: number[],
): Promise<SetProgress[]> {
  return database.query.routineExerciseSetProgress.findMany({
    columns: setProgressPublicFields,
    where: { routineId, exerciseId: { in: exerciseIds } },
    orderBy: { exerciseId: "asc", setType: "asc", setPosition: "asc" },
  });
}
