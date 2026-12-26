package expo.modules.quicksend.direct

import expo.modules.quicksend.http.RequestRefusedException
import expo.modules.quicksend.http.send
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.asFlow
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.flow.flatMapMerge
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.withTimeoutOrNull
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.IOException
import java.util.concurrent.TimeUnit
import kotlin.time.Duration.Companion.milliseconds

/** A computer on the same network that listens for one transfer. */
class DirectConnection private constructor(
  private val client: OkHttpClient,
  private val url: String,
  private val token: String,
) {
  /** Returns the answer's body. */
  suspend fun send(path: String, setMethod: Request.Builder.() -> Unit = {}): ByteArray {
    val request = Request.Builder().url("$url$path").header("Authorization", "Bearer $token")
    return client.send(request.apply(setMethod).build())
  }

  private suspend fun isReachable(): Boolean = try {
    send("/hello")
    true
  } catch (error: IOException) {
    false
  } catch (error: RequestRefusedException) {
    false
  }

  companion object {
    private val CONNECT_TIMEOUT = 1_500.milliseconds

    @OptIn(ExperimentalCoroutinesApi::class)
    suspend fun open(endpoint: DirectEndpoint): DirectConnection? {
      val client = clientFor(endpoint)
      return withTimeoutOrNull(CONNECT_TIMEOUT) {
        endpoint.addresses.asFlow()
          .flatMapMerge { address ->
            flow {
              val computer = DirectConnection(client, "https://$address:${endpoint.port}", endpoint.token)
              if (computer.isReachable()) emit(computer)
            }
          }
          .firstOrNull()
      }
    }

    private fun clientFor(endpoint: DirectEndpoint) = OkHttpClient.Builder()
      .trustOnly(PinnedCertificate(endpoint.certificateSha256))
      .writeTimeout(10, TimeUnit.SECONDS)
      .readTimeout(10, TimeUnit.SECONDS)
      // The computer takes and gives each chunk once: asking again would end the transfer.
      .retryOnConnectionFailure(false)
      .build()
  }
}
