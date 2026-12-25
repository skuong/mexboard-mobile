package expo.modules.quicksend

import android.content.Intent
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

/**
 * The "Send clipboard" tile. A tile can't read the clipboard itself, so a tap
 * opens [SendClipboardActivity], which can, and collapses the panel.
 */
class SendClipboardTileService : TileService() {
  override fun onStartListening() {
    super.onStartListening()
    val tile = qsTile ?: return
    // Sealing clips needs the platform's ChaCha20-Poly1305, so the tile is grayed out before Android 9.
    tile.state = if (XChaCha20Poly1305.isSupported) Tile.STATE_INACTIVE else Tile.STATE_UNAVAILABLE
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      tile.subtitle = getString(R.string.quick_send_tile_subtitle)
    }
    tile.updateTile()
  }

  override fun onClick() {
    super.onClick()
    // CLEAR_TASK makes every tap start a fresh activity, even if an earlier one hasn't closed yet.
    val readClipboard = Intent(this, SendClipboardActivity::class.java)
      .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK or Intent.FLAG_ACTIVITY_NO_ANIMATION)
    openFromTile(readClipboard)
  }
}
