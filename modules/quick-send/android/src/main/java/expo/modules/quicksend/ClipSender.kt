package expo.modules.quicksend

import android.content.Context

/**
 * Seals the clipboard text the way the app would, then posts it. Follows the
 * app's rule: plain text only when the user turned encryption off on this
 * phone, and nothing at all while this phone has no usable key.
 */
class ClipSender(private val context: Context) {
  fun send(text: String): SendOutcome {
    if (text.length > MAX_CLIP_LENGTH) return SendOutcome.TOO_LONG
    val config = TileSendConfigStore(context).load() ?: return SendOutcome.SIGNED_OUT
    val poster = ClipPoster(config)

    return when (val sealing = config.sealing) {
      is TileSendConfig.Sealing.Sealed -> {
        if (text.toByteArray().size > MAX_SEALED_BYTES) return SendOutcome.TOO_LONG
        poster.post(ClipSealer(sealing.clipKey, sealing.keyId).seal(text), encrypted = true)
      }
      TileSendConfig.Sealing.Plain -> poster.post(text, encrypted = false)
      TileSendConfig.Sealing.NotReady -> SendOutcome.ENCRYPTION_NOT_READY
    }
  }

  private companion object {
    /** MAX_CLIP_CONTENT_LENGTH in the app's sync-protocol.ts. */
    const val MAX_CLIP_LENGTH = 256 * 1024

    /** MAX_CLIP_BYTES in the app's sealed-clip.ts. */
    const val MAX_SEALED_BYTES = 640 * 1024
  }
}
