package expo.modules.quicksend.uploads

import expo.modules.quicksend.direct.ComputerUnreachableException
import expo.modules.quicksend.direct.DirectEndpoint
import expo.modules.quicksend.direct.DirectProblem
import expo.modules.quicksend.http.RequestRefusedException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File
import java.io.FileNotFoundException
import java.io.IOException

class FileSenderTest {
  @get:Rule val folder = TemporaryFolder()

  private val server = FakeUploadApi()
  private val laptop = FakeUploadApi()
  private val desktop = FakeUploadApi()
  private val computers = mutableMapOf("laptop" to laptop, "desktop" to desktop)
  private val progress = RecordedProgress()
  private val sender = FileSender(server, SingleTry, progress, connect = ::connect)

  private fun connect(endpoint: DirectEndpoint) =
    computers[endpoint.deviceId] ?: throw ComputerUnreachableException(DirectProblem.VPN_ON_PHONE)

  @Test
  fun aFileForComputersNearbyNeverTouchesTheServer() {
    send(endpoints = listOf("laptop", "desktop"))
    assertEquals(listOf("0/0 true", "complete"), laptop.calls)
    assertEquals(listOf("0/0 true", "complete"), desktop.calls)
    assertEquals(emptyList<String>(), server.calls)
    assertEquals(
      listOf("direct", "10 bytes", "laptop RECEIVED", "direct", "10 bytes", "desktop RECEIVED"),
      progress.events,
    )
  }

  @Test
  fun otherDevicesGetTheFileThroughTheServer() {
    send(endpoints = listOf("laptop"), serverDeviceIds = listOf("tablet"))
    assertEquals(listOf("0/0 true", "complete"), laptop.calls)
    assertEquals(listOf("create for tablet", "0/0 true", "complete"), server.calls)
  }

  @Test
  fun aComputerThatCannotBeReachedGetsTheFileThroughTheServer() {
    computers -= "laptop"
    send(endpoints = listOf("laptop"))
    assertEquals(listOf("create for laptop", "0/0 true", "complete"), server.calls)
    assertEquals(listOf("laptop VPN_ON_PHONE", "server", "10 bytes"), progress.events)
  }

  @Test
  fun startsOverThroughTheServerWhenTheConnectionBreaks() {
    laptop.completeFailures += IOException("out of connect")
    send(endpoints = listOf("laptop"))
    assertEquals(listOf("create for laptop", "0/0 true", "complete"), server.calls)
    assertEquals(listOf("direct", "10 bytes", "laptop BROKEN_OFF", "server", "10 bytes"), progress.events)
  }

  @Test
  fun usesTheServerWhenTheComputerCannotSaveTheFile() {
    laptop.failures += RequestRefusedException("not-saved", 507)
    send(endpoints = listOf("laptop"))
    assertEquals(listOf("create for laptop", "0/0 true", "complete"), server.calls)
  }

  @Test
  fun leavesAComputerAloneWhoseUserDeclined() {
    laptop.failures += RequestRefusedException("declined", 410)
    send(endpoints = listOf("laptop"))
    assertEquals(emptyList<String>(), server.calls)
    assertEquals(listOf("direct", "laptop DECLINED"), progress.events)
  }

  @Test
  fun tellsTheComputerWhenSendingIsCancelled() {
    laptop.failures += CancellationException("the user cancelled")
    assertThrows(CancellationException::class.java) { send(endpoints = listOf("laptop")) }
    assertEquals(listOf("0/0 true", "cancel"), laptop.calls)
    assertEquals(emptyList<String>(), server.calls)
  }

  @Test
  fun aMissingFileFailsInsteadOfTryingTheServer() {
    val missing = fileToUpload(File(folder.root, "gone.jpg"), 10)
    assertThrows(FileNotFoundException::class.java) { send(endpoints = listOf("laptop"), file = missing) }
    assertEquals(emptyList<String>(), server.calls)
  }

  private fun send(
    endpoints: List<String>,
    serverDeviceIds: List<String> = emptyList(),
    file: FileToUpload = folder.fileOf(10),
  ) = runBlocking {
    sender.send(uploadOf(file, serverDeviceIds = serverDeviceIds, directEndpoints = endpoints.map(::endpointOf)))
  }

  private fun endpointOf(deviceId: String) = DirectEndpoint(deviceId, listOf("10.0.0.2"), 4000, ByteArray(32), "token")
}

private class RecordedProgress : SendProgress {
  val events = mutableListOf<String>()

  override fun onStart(isDirect: Boolean) {
    events += if (isDirect) "direct" else "server"
  }

  override fun onChunkSent(plaintextBytes: Int) {
    events += "$plaintextBytes bytes"
  }

  override fun onDirectOutcome(deviceId: String, outcome: DirectOutcome) {
    events += "$deviceId $outcome"
  }

  override fun onDirectProblem(deviceId: String, problem: DirectProblem) {
    events += "$deviceId $problem"
  }
}
