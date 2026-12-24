package expo.modules.quicksend

import android.util.Base64

/** Unpadded base64url, as the app and the desktop write keys and sealed clips. */
object Base64Url {
  private const val FLAGS = Base64.URL_SAFE or Base64.NO_PADDING or Base64.NO_WRAP

  fun encode(bytes: ByteArray): String = Base64.encodeToString(bytes, FLAGS)

  fun decode(text: String): ByteArray = Base64.decode(text, FLAGS)
}
