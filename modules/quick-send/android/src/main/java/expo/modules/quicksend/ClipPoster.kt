package expo.modules.quicksend

import android.util.Log
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

/**
 * Sends a clip to all of the user's other devices with one request to
 * POST /api/clips, the same route the app's post-clip.ts uses.
 */
class ClipPoster(private val config: TileSendConfig) {
  fun post(content: String, encrypted: Boolean): SendOutcome {
    val connection = URL("${config.serverUrl}/api/clips").openConnection() as HttpURLConnection
    return try {
      connection.requestMethod = "POST"
      connection.connectTimeout = TIMEOUT_MILLIS
      connection.readTimeout = TIMEOUT_MILLIS
      connection.doOutput = true
      connection.setRequestProperty("Authorization", "Bearer ${config.sessionToken}")
      connection.setRequestProperty("Content-Type", "application/json")
      connection.setRequestProperty("X-Mexboard-Device-Id", config.deviceId)
      val body = JSONObject().put("content", content).put("encrypted", encrypted).toString()
      connection.outputStream.use { it.write(body.toByteArray()) }
      outcomeFor(connection.responseCode)
    } catch (error: IOException) {
      Log.w(TAG, "Sending the clipboard failed", error)
      SendOutcome.OFFLINE
    } finally {
      connection.disconnect()
    }
  }

  private fun outcomeFor(status: Int): SendOutcome = when {
    status == HttpURLConnection.HTTP_UNAUTHORIZED -> SendOutcome.SIGNED_OUT
    status in 200..299 -> SendOutcome.SENT
    else -> SendOutcome.REFUSED
  }

  private companion object {
    const val TAG = "MexboardQuickSend"
    const val TIMEOUT_MILLIS = 15_000
  }
}
