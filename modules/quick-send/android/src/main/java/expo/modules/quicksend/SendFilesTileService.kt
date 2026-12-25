package expo.modules.quicksend

import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService
import expo.modules.quicksend.uploads.FileUploadState
import expo.modules.quicksend.uploads.FileUploadStatus
import expo.modules.quicksend.uploads.FileUploads
import expo.modules.quicksend.uploads.firstUnderWay
import kotlinx.coroutines.Job
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch

/** The "Send files" tile: opens the Send sheet on its Files tab, and shows an upload's progress. */
class SendFilesTileService : TileService() {
  private val scope = MainScope()
  private var showing: Job? = null

  override fun onStartListening() {
    super.onStartListening()
    showing = scope.launch {
      FileUploads.states.map { it.firstUnderWay() }.distinctUntilChanged().collect(::show)
    }
  }

  override fun onStopListening() {
    showing?.cancel()
    super.onStopListening()
  }

  override fun onDestroy() {
    scope.cancel()
    super.onDestroy()
  }

  override fun onClick() {
    super.onClick()
    openFromTile(SendSheetLink.intent(this, SendSheetLink.Tab.FILES))
  }

  private fun show(upload: FileUploadState?) {
    val tile = qsTile ?: return
    // Never unavailable: a grayed-out tile can't be tapped, and the tap leads to the sign-in.
    tile.state = if (upload == null) Tile.STATE_INACTIVE else Tile.STATE_ACTIVE
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      tile.subtitle = if (upload == null) describeAccount() else describeProgress(upload)
    }
    tile.updateTile()
  }

  private fun describeProgress(upload: FileUploadState): String =
    if (upload.status == FileUploadStatus.WAITING) getString(R.string.send_files_tile_waiting)
    else getString(R.string.send_files_tile_sending, upload.percent)

  private fun describeAccount(): String = getString(
    if (TileSendConfigStore(this).isSaved()) R.string.quick_send_tile_subtitle
    else R.string.quick_send_tile_signed_out
  )
}
