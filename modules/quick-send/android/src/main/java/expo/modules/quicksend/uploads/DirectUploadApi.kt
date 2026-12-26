package expo.modules.quicksend.uploads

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

class DirectUploadApi private constructor(
  private val client: OkHttpClient,
  private val url: String,
  private val token: String,
) : UploadApi {
  override suspend fun putChunk(position: ChunkPosition, sealedChunk: ByteArray) {
    val path = "/files/${position.fileIndex}/chunks/${position.chunkIndex}"
    client.send(request(path).put(binaryBody(sealedChunk)).build())
  }

  override suspend fun complete(transferId: String) = client.send(request("/complete").post(jsonBody()).build())

  override suspend fun cancel(transferId: String) = client.send(request("/transfer").delete().build())

  private suspend fun isReachable(): Boolean = try {
    client.send(request("/hello").build())
    true
  } catch (error: IOException) {
    false
  } catch (error: UploadRefusedException) {
    false
  }

  private fun request(path: String) = Request.Builder().url("$url$path").header("Authorization", "Bearer $token")

  companion object {
    const val DECLINED = "declined"

    private val CONNECT_TIMEOUT = 1_500.milliseconds

    @OptIn(ExperimentalCoroutinesApi::class)
    suspend fun connect(endpoint: DirectEndpoint): DirectUploadApi? {
      val client = clientFor(endpoint)
      return withTimeoutOrNull(CONNECT_TIMEOUT) {
        endpoint.addresses.asFlow()
          .flatMapMerge { address ->
            flow {
              val computer = DirectUploadApi(client, "https://$address:${endpoint.port}", endpoint.token)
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
      // The computer takes each chunk once: sending one again would end the transfer.
      .retryOnConnectionFailure(false)
      .build()
  }
}
