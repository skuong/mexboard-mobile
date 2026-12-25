package expo.modules.quicksend

import android.annotation.SuppressLint
import android.app.PendingIntent
import android.content.Intent
import android.os.Build
import android.service.quicksettings.TileService

/** Collapses Quick Settings and opens the activity, asking to unlock the phone first when it is locked. */
fun TileService.openFromTile(intent: Intent) {
  if (isLocked) unlockAndRun { openAndCollapse(intent) } else openAndCollapse(intent)
}

@SuppressLint("StartActivityAndCollapseDeprecated")
private fun TileService.openAndCollapse(intent: Intent) {
  intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
  if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
    val pendingIntent = PendingIntent.getActivity(
      this,
      0,
      intent,
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_ONE_SHOT or PendingIntent.FLAG_UPDATE_CURRENT
    )
    startActivityAndCollapse(pendingIntent)
  } else {
    @Suppress("DEPRECATION")
    startActivityAndCollapse(intent)
  }
}
