# Architecture deletion review

A fictional scheduling app has one web entry point and three modules that look like forwarding layers. Judge each candidate by what disappears when you delete it.

```text
src/web/shifts.ts
  -> src/shifts/shift-query.ts -> src/shifts/roster.ts
  -> src/shifts/shift-write.ts -> src/shifts/roster.ts

src/worker.ts -> src/jobs/loader.ts -> handler key from deployment config
                                         possible target: src/jobs/export-shifts.ts
```

| Candidate | Owner and evidence | Behavior to preserve | Smallest check and decision |
|---|---|---|---|
| `src/shifts/shift-query.ts` | The roster owns the query. The web handler is the only production caller. The wrapper returns the same result and does no validation or mapping. | The GET route returns the same rows, order and response shape. | Point the route at the roster and replay a two-row request. Check the empty result too. If both responses match and the import scan finds no other consumer, remove the wrapper. |
| `src/shifts/shift-write.ts` | The roster owns writes, but the wrapper currently enforces team membership before any write. | An outside user gets a denial and no row changes. An authorized user can update their team's shift. | Move the check to the owner first. Call the owner's write operation with both actors and verify the stored rows as well as the responses. Removing the wrapper before that move loses the invariant. |
| `src/jobs/export-shifts.ts` | The worker loads handlers by configured key. The source search finds a fixture with that key and no static import of the handler. The deployment configuration is outside the checkout. | Any deployed export job must still resolve its handler. | Keep the handler for now. Ask the deployment owner for the active handler map, then replay the worker startup with that configuration. The fixture proves a possible load path, but neither whether it is active nor whether any deployment still needs it. |

In the review, record which production paths you searched and which runtime inputs you could inspect. A passing test of a wrapper confirms only the behavior that test exercises. When an owner or deployment input is missing, write down the unresolved question and keep the deletion out of the proposed change.

See the [architecture skill](../../skills/aes-architecture/SKILL.md) for the deletion and production reachability checks.
