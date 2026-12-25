package expo.modules.quicksend

import org.junit.Assert.assertEquals
import org.junit.Test
import java.util.Base64

/**
 * The clip in sync-encryption-test-vectors.json, which the desktop app and the
 * TypeScript code are tested against too. The clip key is the one they derive
 * from its sync key.
 */
class XChaCha20Poly1305Test {
  private val keyId = "JSBzoTuK6TP0tbsA_5rmVw"
  private val clipKey = "e3193f39d3e20cf6a297773776da3b03e4eb4816d5a4c28a8053009606ffe189".hexToBytes()
  private val nonce = "6465666768696a6b6c6d6e6f707172737475767778797a7b".hexToBytes()

  @Test
  fun sealsAClipExactlyLikeTheOtherApps() {
    val ciphertext = XChaCha20Poly1305.encrypt(
      key = clipKey,
      nonce = nonce,
      plaintext = "Hello from Mexboard 👋".toByteArray(),
      associatedData = "mexboard/v1/clip.$keyId".toByteArray(),
    )

    val body = Base64.getUrlEncoder().withoutPadding().encodeToString(nonce + ciphertext)
    assertEquals("ZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXp7qFhO5CYWHgfaMYJ-65edDzTLkeJXkIRwih5DJPEYo2uZtpSPeYEkYA", body)
  }

  private fun String.hexToBytes() = chunked(2).map { it.toInt(16).toByte() }.toByteArray()
}
