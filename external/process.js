/**
 * @name sleep
 * @canopy-type Float -> a
 */
var sleep = _Process_sleep;

/**
 * Like sleep, but the timer is marked as background work for test seams.
 *
 * Right after setTimeout, the timer id is handed to `globalThis.__canopy_backgroundTimer(id)` when
 * a test seam installed that function (canopy/test web adapter, canopy-native test seam). The seam
 * then reports the timer with `ambient: true`, so it never holds an idle settle however soon it is
 * due. Without a seam the function is absent and this is exactly `sleep`. A throwing seam hook
 * cannot break the sleep.
 *
 * @name sleepBackground
 * @canopy-type Float -> a
 */
function sleepBackground(time)
{
	return _Scheduler_binding(function(callback) {
		var id = setTimeout(function() {
			callback(_Scheduler_succeed(_Utils_Tuple0));
		}, time);
		var mark = typeof globalThis === 'undefined' ? undefined : globalThis.__canopy_backgroundTimer;
		if (typeof mark === 'function')
		{
			try { mark(id); } catch (e) { /* a test-seam hook must never break the timer */ }
		}
		return function() { clearTimeout(id); };
	});
}
