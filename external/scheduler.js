/**
 * @name succeed
 * @canopy-type a -> b
 */
var succeed = _Scheduler_succeed;

/**
 * @name fail
 * @canopy-type a -> b
 */
var fail = _Scheduler_fail;

/**
 * @name andThen
 * @canopy-type (a -> b) -> c -> d
 */
var andThen = _Scheduler_andThen;

/**
 * @name onError
 * @canopy-type (a -> b) -> c -> d
 */
var onError = _Scheduler_onError;

/**
 * @name spawn
 * @canopy-type a -> b
 */
var spawn = _Scheduler_spawn;

/**
 * @name kill
 * @canopy-type a -> b
 */
var kill = _Scheduler_kill;
