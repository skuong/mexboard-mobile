package expo.modules.quicksend.uploads

import expo.modules.quicksend.http.RequestRefusedException
import kotlin.time.Duration
import kotlin.time.Duration.Companion.hours
import kotlin.time.Duration.Companion.seconds
import kotlin.time.TimeMark
import kotlin.time.TimeSource
import java.io.IOException

fun interface RetryPolicy {
  /** `mayBeDone` is true when an earlier try got no answer: the other side may have done it already. */
  suspend fun untilDone(step: suspend (mayBeDone: Boolean) -> Unit)
}

val SingleTry = RetryPolicy { step -> step(false) }

/**
 * Tries a step of an upload until it works. Without a connection it waits for
 * one, for as long as the server keeps an unfinished upload. A server problem
 * that may pass gets a few more tries, and any other refusal ends the upload.
 */
class UploadRetry(
  private val startedAt: TimeMark = TimeSource.Monotonic.markNow(),
  /** Waits this long, or less when the connection comes back sooner. */
  private val pause: suspend (Duration) -> Unit,
  private val onWaitingChange: (isWaiting: Boolean) -> Unit,
) : RetryPolicy {
  override suspend fun untilDone(step: suspend (mayBeDone: Boolean) -> Unit) {
    var delay = FIRST_DELAY
    var refusalCount = 0
    var gotNoAnswer = false
    while (true) {
      try {
        step(gotNoAnswer)
        if (gotNoAnswer) onWaitingChange(false)
        return
      } catch (error: IOException) {
        if (startedAt.elapsedNow() >= UPLOAD_WINDOW) throw error
        gotNoAnswer = true
        onWaitingChange(true)
      } catch (error: RequestRefusedException) {
        refusalCount++
        if (!error.mayPass || refusalCount > MAX_REFUSAL_RETRIES) throw error
      }
      pause(delay)
      delay = (delay * 2).coerceAtMost(LONGEST_DELAY)
    }
  }

  companion object {
    /** How long the server keeps an upload that hasn't finished. */
    val UPLOAD_WINDOW = 6.hours
    const val MAX_REFUSAL_RETRIES = 4
    private val FIRST_DELAY = 1.seconds
    private val LONGEST_DELAY = 30.seconds
  }
}
