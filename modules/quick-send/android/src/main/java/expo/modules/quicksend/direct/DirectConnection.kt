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
import java.net.Proxy
import java.util.concurrent.TimeUnit
import javax.net.SocketFactory

class DirectConnection private constructor(
  private val client: OkHttpClient,
  private val url: String,
  private val token: String,
) {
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
    private const val WAIT_FOR_ANY_ANSWER_MS = 2_500L

    suspend fun open(endpoint: DirectEndpoint, networks: PhoneNetworks): DirectConnection {
      val plan = ConnectionPlan.of(endpoint.addresses, networks)
      return connect(endpoint, plan) ?: throw ComputerUnreachableException(plan.problemIfUnreachable)
    }

    @OptIn(ExperimentalCoroutinesApi::class)
    private suspend fun connect(endpoint: DirectEndpoint, plan: ConnectionPlan): DirectConnection? {
      if (plan.attempts.isEmpty()) return null
      val clients = plan.attempts.map { it.socketFactory }.distinct().associateWith { clientFor(endpoint, it) }
      return withTimeoutOrNull(plan.timeout) {
        plan.attempts.asFlow()
          .flatMapMerge(concurrency = plan.attempts.size) { attempt ->
            flow {
              val client = clients.getValue(attempt.socketFactory)
              val url = "https://${attempt.address}:${endpoint.port}"
              val computer = DirectConnection(client, url, endpoint.token)
              if (computer.isReachable()) emit(computer)
            }
          }
          .firstOrNull()
      }
    }

    private fun clientFor(endpoint: DirectEndpoint, socketFactory: SocketFactory) = OkHttpClient.Builder()
      .socketFactory(socketFactory)
      .proxy(Proxy.NO_PROXY)
      .trustOnly(PinnedCertificate(endpoint.certificateSha256))
      .connectTimeout(WAIT_FOR_ANY_ANSWER_MS, TimeUnit.MILLISECONDS)
      .writeTimeout(10, TimeUnit.SECONDS)
      .readTimeout(10, TimeUnit.SECONDS)
      .sendEachRequestOnlyOnce()
      .build()

    private fun OkHttpClient.Builder.sendEachRequestOnlyOnce() = retryOnConnectionFailure(false)
  }
}
