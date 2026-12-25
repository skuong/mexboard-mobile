package expo.modules.quicksend

import android.app.StatusBarManager
import android.content.ComponentName
import android.graphics.drawable.Icon
import android.os.Build
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Lets the app offer to add its tiles to Quick Settings, and hand the
 * "Send clipboard" tile what it needs to send without the app running.
 */
class QuickSendModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("QuickSend")

    /** Android 13 and later can ask to add the tile; older versions can't. */
    Function("canAskToAddTile") {
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
    }

    /** Resolves with "added", "already-added", "not-added" or "failed". */
    AsyncFunction("askToAddTile") { tileName: String, promise: Promise ->
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
        promise.resolve("failed")
        return@AsyncFunction
      }
      val tile = AppTile.named(tileName)
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val statusBar = context.getSystemService(StatusBarManager::class.java)
      statusBar.requestAddTileService(
        ComponentName(context, tile.service),
        context.getString(tile.label),
        Icon.createWithResource(context, tile.icon),
        context.mainExecutor
      ) { result -> promise.resolve(describeAddTileResult(result)) }
    }

    AsyncFunction("saveTileSendConfig") { config: TileSendConfigRecord ->
      configStore().save(config.toConfig())
    }

    AsyncFunction("clearTileSendConfig") {
      configStore().clear()
    }

    /** The text of a tile tap while signed out, once, or null. */
    Function("takeTextFromTile") {
      SendSheetText.take()
    }
  }

  private fun configStore(): TileSendConfigStore {
    val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
    return TileSendConfigStore(context)
  }

  private fun describeAddTileResult(result: Int): String = when (result) {
    StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ADDED -> "added"
    StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ALREADY_ADDED -> "already-added"
    StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_NOT_ADDED -> "not-added"
    else -> "failed"
  }
}
