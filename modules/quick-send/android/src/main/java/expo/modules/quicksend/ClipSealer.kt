package expo.modules.quicksend

import java.security.SecureRandom

/**
 * Seals clip text the way the app's sealed-text.ts and the desktop's
 * sealed_text.rs do: `v1.<key id>.<nonce + ciphertext + tag>` in unpadded
 * base64url, with "mexboard/v1/clip.<key id>" as associated data. The app
 * hands over the clip key already derived from the sync key.
 */
class ClipSealer(private val clipKey: ByteArray, private val keyId: String) {
  /** Pass a nonce only in tests: a nonce must never be reused. */
  fun seal(text: String, nonce: ByteArray = randomNonce()): String {
    val associatedData = "mexboard/v1/clip.$keyId".toByteArray()
    val ciphertext = XChaCha20Poly1305.encrypt(clipKey, nonce, text.toByteArray(), associatedData)
    return "v1.$keyId.${Base64Url.encode(nonce + ciphertext)}"
  }

  private fun randomNonce() =
    ByteArray(XChaCha20Poly1305.NONCE_LENGTH).also { SecureRandom().nextBytes(it) }
}
