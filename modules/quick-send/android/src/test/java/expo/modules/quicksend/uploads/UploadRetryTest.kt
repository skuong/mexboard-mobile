package expo.modules.quicksend.uploads

import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.IOException
import kotlin.time.Duration
import kotlin.time.Duration.Companion.seconds
import kotlin.time.TestTimeSource

class UploadRetryTest {
  private val clock = TestTimeSource()
  private val pauses = mutableListOf<Duration>()
  private val waitingChanges = mutableListOf<Boolean>()
  private val retry = UploadRetry(
    startedAt = clock.markNow(),
    pause = { pauses += it; clock += it },
    onWaitingChange = { waitingChanges += it },
  )

  @Test
  fun waitsForTheConnectionThenCarriesOn() = runBlocking {
    var tryCount = 0
    retry.untilDone { mayBeDone ->
      assertEquals(tryCount > 0, mayBeDone)
      if (++tryCount < 4) throw IOException("offline")
    }
    assertEquals(listOf(1.seconds, 2.seconds, 4.seconds), pauses)
    assertEquals(listOf(true, true, true, false), waitingChanges)
  }

  @Test
  fun givesUpWhenTheServerNoLongerKeepsTheUpload() {
    assertThrows(IOException::class.java) {
      runBlocking { retry.untilDone { throw IOException("offline") } }
    }
    assertTrue(pauses.fold(Duration.ZERO, Duration::plus) >= UploadRetry.UPLOAD_WINDOW)
  }

  @Test
  fun triesAPassingServerProblemAFewTimes() {
    var tryCount = 0
    assertThrows(UploadRefusedException::class.java) {
      runBlocking { retry.untilDone { tryCount++; throw UploadRefusedException("unknown", 503) } }
    }
    assertEquals(1 + UploadRetry.MAX_REFUSAL_RETRIES, tryCount)
  }

  @Test
  fun endsAtOnceWhenTheServerRefuses() {
    assertThrows(UploadRefusedException::class.java) {
      runBlocking { retry.untilDone { throw UploadRefusedException("over-limit", 409) } }
    }
    assertEquals(emptyList<Duration>(), pauses)
  }
}
