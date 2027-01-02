package expo.modules.quicksend.downloads

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.quicksend.XChaCha20Poly1305
import expo.modules.quicksend.direct.AndroidPhoneNetworks
import expo.modules.quicksend.direct.ComputerUnreachableException
import expo.modules.quicksend.direct.DirectConnection
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.selects.select
import java.util.concurrent.ConcurrentHashMap

class DirectDownloadModule : Module() {
  private val stops = ConcurrentHashMap<String, CompletableDeferred<Unit>>()

  override fun definition() = ModuleDefinition {
    Name("DirectDownload")
    Events(ON_PROGRESS)

    Function("isSupported") {
      XChaCha20Poly1305.isSupported
    }

    AsyncFunction("receive") Coroutine { download: DirectDownloadRecord ->
      val stop = CompletableDeferred<Unit>()
      stops[download.transferId] = stop
      try {
        receiveUnlessStopped(download, stop).id
      } catch (error: ComputerUnreachableException) {
        error.problem.nameInApp
      } finally {
        stops -= download.transferId
      }
    }

    Function("stop") { transferId: String ->
      stops[transferId]?.complete(Unit)
      Unit
    }
  }

  private suspend fun receiveUnlessStopped(record: DirectDownloadRecord, stop: CompletableDeferred<Unit>) =
    coroutineScope {
      val receiving = async(Dispatchers.IO) { receive(record) }
      select {
        receiving.onAwait { it }
        stop.onAwait {
          receiving.cancel()
          DirectDownloadEnd.STOPPED
        }
      }
    }

  private suspend fun receive(record: DirectDownloadRecord): DirectDownloadEnd {
    val networks = AndroidPhoneNetworks(context())
    val computer = DirectConnection.open(record.endpoint.toEndpoint(), networks)
    var receivedBytes = 0L
    reportProgress(record.transferId, receivedBytes)
    val receiver = DirectReceiver(DirectDownloadApi(computer)) { plaintextBytes ->
      receivedBytes += plaintextBytes
      reportProgress(record.transferId, receivedBytes)
    }
    receiver.receive(record.toDownload())
    return DirectDownloadEnd.RECEIVED
  }

  private fun reportProgress(transferId: String, receivedBytes: Long) =
    sendEvent(ON_PROGRESS, mapOf("transferId" to transferId, "receivedBytes" to receivedBytes))

  private fun context(): Context = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private companion object {
    const val ON_PROGRESS = "onProgress"
  }
}

enum class DirectDownloadEnd(val id: String) {
  RECEIVED("received"),
  STOPPED("stopped"),
}
