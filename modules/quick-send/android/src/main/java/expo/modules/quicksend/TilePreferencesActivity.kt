package expo.modules.quicksend

import android.app.Activity
import android.content.ComponentName
import android.content.Intent
import android.os.Build
import android.os.Bundle

/**
 * Android opens this when a tile is touched and held, in place of the App
 * info screen. It shows nothing itself: it opens the Send sheet on the tab
 * that matches the tile.
 */
class TilePreferencesActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    startActivity(SendSheetLink.intent(this, tabFor(heldTile())))
    finish()
  }

  private fun heldTile(): ComponentName? =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      intent.getParcelableExtra(Intent.EXTRA_COMPONENT_NAME, ComponentName::class.java)
    } else {
      @Suppress("DEPRECATION")
      intent.getParcelableExtra(Intent.EXTRA_COMPONENT_NAME)
    }

  private fun tabFor(tile: ComponentName?): SendSheetLink.Tab =
    if (tile?.className == SendFilesTileService::class.java.name) SendSheetLink.Tab.FILES
    else SendSheetLink.Tab.TEXT
}
