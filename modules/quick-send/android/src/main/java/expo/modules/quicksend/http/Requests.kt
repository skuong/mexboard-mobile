package expo.modules.quicksend.http

import kotlinx.coroutines.suspendCancellableCoroutine
import okhttp3.Call
import okhttp3.Callback
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.Response
import org.json.JSONObject
import java.io.IOException
import kotlin.coroutines.resumeWithException

private val BINARY = "application/octet-stream".toMediaType()
private val JSON = "application/json".toMediaType()

fun binaryBody(bytes: ByteArray): RequestBody = bytes.toRequestBody(BINARY)

fun jsonBody(json: JSONObject = JSONObject()): RequestBody = json.toString().toRequestBody(JSON)

class RequestRefusedException(val reason: String, val httpStatus: Int) :
  Exception("The request was refused with $httpStatus: $reason") {
  /** Too many requests, or a problem on the server that may pass. */
  val mayPass get() = httpStatus == 429 || httpStatus >= 500
}

/** The answer named no reason. */
private const val UNNAMED_REASON = "unknown"

/** Returns the answer's body. */
suspend fun OkHttpClient.send(request: Request): ByteArray = suspendCancellableCoroutine { continuation ->
  val call = newCall(request)
  continuation.invokeOnCancellation { call.cancel() }
  call.enqueue(object : Callback {
    override fun onResponse(call: Call, response: Response) =
      continuation.resumeWith(runCatching { response.use(::readBody) })

    override fun onFailure(call: Call, e: IOException) = continuation.resumeWithException(e)
  })
}

private fun readBody(response: Response): ByteArray {
  if (!response.isSuccessful) throw RequestRefusedException(reasonOf(response), response.code)
  return response.body!!.bytes()
}

private fun reasonOf(response: Response): String =
  runCatching { JSONObject(response.body!!.string()).getString("reason") }
    .getOrDefault(UNNAMED_REASON)
