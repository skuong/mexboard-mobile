package expo.modules.quicksend

import android.service.quicksettings.TileService

/** The app's Quick Settings tiles. `id` is their name in quick-send-module.ts. */
enum class AppTile(
  private val id: String,
  val service: Class<out TileService>,
  val label: Int,
  val icon: Int,
) {
  SEND_CLIPBOARD(
    "send-clipboard",
    SendClipboardTileService::class.java,
    R.string.quick_send_tile_label,
    R.drawable.quick_send_tile_icon,
  ),
  SEND_FILES(
    "send-files",
    SendFilesTileService::class.java,
    R.string.send_files_tile_label,
    R.drawable.send_files_tile_icon,
  );

  companion object {
    fun named(id: String): AppTile = entries.first { it.id == id }
  }
}
