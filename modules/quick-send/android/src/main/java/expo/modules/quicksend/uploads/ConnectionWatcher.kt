package expo.modules.quicksend.uploads

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.time.Duration

/** Ends a pause between tries early when the phone gets a connection. */
class ConnectionWatcher(context: Context) {
  private val connectivity = context.getSystemService(ConnectivityManager::class.java)
  private val connected = Channel<Unit>(Channel.CONFLATED)
  private val callback = object : ConnectivityManager.NetworkCallback() {
    override fun onAvailable(network: Network) {
      connected.trySend(Unit)
    }
  }

  init {
    connectivity.registerDefaultNetworkCallback(callback)
  }

  suspend fun pause(duration: Duration) {
    withTimeoutOrNull(duration) { connected.receive() }
  }

  fun close() = connectivity.unregisterNetworkCallback(callback)
}
