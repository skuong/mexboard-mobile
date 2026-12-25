package expo.modules.quicksend

import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

/** The "Send files" tile: opens the Send sheet on its Files tab. */
class SendFilesTileService : TileService() {
  override fun onStartListening() {
    super.onStartListening()
    val tile = qsTile ?: return
    // Never unavailable: a grayed-out tile can't be tapped, and the tap leads to the sign-in.
    tile.state = Tile.STATE_INACTIVE
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      tile.subtitle = getString(describeAccount())
    }
    tile.updateTile()
  }

  override fun onClick() {
    super.onClick()
    openFromTile(SendSheetLink.intent(this, SendSheetLink.Tab.FILES))
  }

  private fun describeAccount(): Int =
    if (TileSendConfigStore(this).isSaved()) R.string.quick_send_tile_subtitle
    else R.string.quick_send_tile_signed_out
}
