package expo.modules.quicksend

import android.os.Build
import java.nio.ByteBuffer
import java.nio.ByteOrder
import javax.crypto.Cipher
import javax.crypto.spec.IvParameterSpec
import javax.crypto.spec.SecretKeySpec

/**
 * XChaCha20-Poly1305 (draft-irtf-cfrg-xchacha) on top of the platform's
 * ChaCha20-Poly1305, which Android has from 9 (API 28). HChaCha20 turns the
 * key and the nonce's first 16 bytes into a subkey; the last 8 bytes become
 * the 12-byte ChaCha20-Poly1305 nonce, after 4 zero bytes.
 */
object XChaCha20Poly1305 {
  const val NONCE_LENGTH = 24

  /** The platform's ChaCha20-Poly1305 arrived in Android 9. */
  val isSupported = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P

  /** Returns the ciphertext followed by the 16-byte tag. */
  fun encrypt(key: ByteArray, nonce: ByteArray, plaintext: ByteArray, associatedData: ByteArray): ByteArray =
    startCipher(Cipher.ENCRYPT_MODE, key, nonce, associatedData).doFinal(plaintext)

  /** Takes the ciphertext followed by the 16-byte tag. Throws an AEADBadTagException when either was changed. */
  fun decrypt(key: ByteArray, nonce: ByteArray, ciphertext: ByteArray, associatedData: ByteArray): ByteArray =
    startCipher(Cipher.DECRYPT_MODE, key, nonce, associatedData).doFinal(ciphertext)

  private fun startCipher(mode: Int, key: ByteArray, nonce: ByteArray, associatedData: ByteArray): Cipher {
    require(key.size == 32 && nonce.size == NONCE_LENGTH)
    val subkey = hChaCha20(key, nonce.copyOfRange(0, 16))
    val shortNonce = ByteArray(12).also { nonce.copyInto(it, destinationOffset = 4, startIndex = 16) }
    val cipher = chaCha20Poly1305Cipher()
    cipher.init(mode, SecretKeySpec(subkey, "ChaCha20"), IvParameterSpec(shortNonce))
    cipher.updateAAD(associatedData)
    return cipher
  }

  /** Android names it "ChaCha20/Poly1305/NoPadding"; the JDK, used in tests, "ChaCha20-Poly1305". */
  private fun chaCha20Poly1305Cipher(): Cipher =
    runCatching { Cipher.getInstance("ChaCha20/Poly1305/NoPadding") }
      .getOrElse { Cipher.getInstance("ChaCha20-Poly1305") }

  private fun hChaCha20(key: ByteArray, nonce16: ByteArray): ByteArray {
    val state = IntArray(16)
    state[0] = 0x61707865
    state[1] = 0x3320646e
    state[2] = 0x79622d32
    state[3] = 0x6b206574
    littleEndianWords(key).copyInto(state, destinationOffset = 4)
    littleEndianWords(nonce16).copyInto(state, destinationOffset = 12)

    repeat(10) {
      quarterRound(state, 0, 4, 8, 12)
      quarterRound(state, 1, 5, 9, 13)
      quarterRound(state, 2, 6, 10, 14)
      quarterRound(state, 3, 7, 11, 15)
      quarterRound(state, 0, 5, 10, 15)
      quarterRound(state, 1, 6, 11, 12)
      quarterRound(state, 2, 7, 8, 13)
      quarterRound(state, 3, 4, 9, 14)
    }

    val subkey = ByteBuffer.allocate(32).order(ByteOrder.LITTLE_ENDIAN)
    (0..3).forEach { subkey.putInt(state[it]) }
    (12..15).forEach { subkey.putInt(state[it]) }
    return subkey.array()
  }

  private fun quarterRound(state: IntArray, a: Int, b: Int, c: Int, d: Int) {
    state[a] += state[b]; state[d] = (state[d] xor state[a]).rotateLeft(16)
    state[c] += state[d]; state[b] = (state[b] xor state[c]).rotateLeft(12)
    state[a] += state[b]; state[d] = (state[d] xor state[a]).rotateLeft(8)
    state[c] += state[d]; state[b] = (state[b] xor state[c]).rotateLeft(7)
  }

  private fun littleEndianWords(bytes: ByteArray): IntArray {
    val buffer = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
    return IntArray(bytes.size / 4) { buffer.getInt() }
  }
}
