CREATE OR REPLACE FUNCTION public.sync_routine_exercise_set_progress()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    workout_ids integer[];
    routine_ids integer[];
    target_routine_id integer;
BEGIN
    IF TG_TABLE_NAME = 'workouts' THEN
        routine_ids := ARRAY[OLD.routine_id];
        IF TG_OP = 'UPDATE' THEN
            routine_ids := array_append(routine_ids, NEW.routine_id);
        END IF;
    ELSE
        CASE TG_OP
            WHEN 'INSERT' THEN
                workout_ids := ARRAY(SELECT workout_id FROM new_sets);
            WHEN 'UPDATE' THEN
                workout_ids := ARRAY(
                    SELECT workout_id FROM old_sets
                    UNION
                    SELECT workout_id FROM new_sets
                );
            WHEN 'DELETE' THEN
                workout_ids := ARRAY(SELECT workout_id FROM old_sets);
        END CASE;

        -- Keep the workout's routine and finish time stable during the refresh.
        routine_ids := ARRAY(
            SELECT w.routine_id
            FROM public.workouts AS w
            WHERE w.id = ANY(workout_ids)
            ORDER BY w.id
            FOR SHARE OF w
        );
    END IF;

    FOR target_routine_id IN
        SELECT DISTINCT id
        FROM unnest(routine_ids) AS affected(id)
        WHERE id IS NOT NULL
        ORDER BY id
    LOOP
        -- Serialize refreshes for this routine until the transaction commits.
        PERFORM pg_advisory_xact_lock(
            hashtext('public.routine_exercise_set_progress'), target_routine_id
        );

        DELETE FROM public.routine_exercise_set_progress
        WHERE routine_id = target_routine_id;

        INSERT INTO public.routine_exercise_set_progress (
            routine_id, exercise_id, set_type, set_position,
            weight, repetitions, workout_finished_at
        )
        SELECT DISTINCT ON (s.exercise_id, s.type, s.position)
            w.routine_id, s.exercise_id, s.type, s.position,
            s.weight, s.repetitions, w.finished_at
        FROM public.workouts AS w
        JOIN public.workout_exercise_sets AS s ON s.workout_id = w.id
        WHERE w.routine_id = target_routine_id
        ORDER BY s.exercise_id, s.type, s.position, w.finished_at DESC, w.id DESC;
    END LOOP;

    RETURN NULL;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER refresh_progress_after_set_insert
AFTER INSERT ON public.workout_exercise_sets
REFERENCING NEW TABLE AS new_sets
FOR EACH STATEMENT
EXECUTE FUNCTION public.sync_routine_exercise_set_progress();
--> statement-breakpoint
CREATE TRIGGER refresh_progress_after_set_update
AFTER UPDATE ON public.workout_exercise_sets
REFERENCING OLD TABLE AS old_sets NEW TABLE AS new_sets
FOR EACH STATEMENT
EXECUTE FUNCTION public.sync_routine_exercise_set_progress();
--> statement-breakpoint
CREATE TRIGGER refresh_progress_after_set_delete
AFTER DELETE ON public.workout_exercise_sets
REFERENCING OLD TABLE AS old_sets
FOR EACH STATEMENT
EXECUTE FUNCTION public.sync_routine_exercise_set_progress();
--> statement-breakpoint
CREATE TRIGGER refresh_progress_after_workout_change
AFTER UPDATE OF routine_id, finished_at OR DELETE ON public.workouts
FOR EACH ROW
EXECUTE FUNCTION public.sync_routine_exercise_set_progress();
