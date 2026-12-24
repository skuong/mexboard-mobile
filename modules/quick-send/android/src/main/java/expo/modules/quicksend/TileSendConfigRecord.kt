package expo.modules.quicksend

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

/** The TileSendConfig that the app's quick-send-module.ts passes in. */
class TileSendConfigRecord : Record {
  @Field val serverUrl: String = ""
  @Field val sessionToken: String = ""
  @Field val deviceId: String = ""
  @Field val sealing: SealingRecord = SealingRecord()

  fun toConfig() = TileSendConfig(serverUrl, sessionToken, deviceId, sealing.toSealing())
}

class SealingRecord : Record {
  /** "sealed", "plain" or "not-ready". */
  @Field val mode: String = "not-ready"
  @Field val keyId: String? = null

  /** The clip cipher key in unpadded base64url, when mode is "sealed". */
  @Field val clipKey: String? = null

  fun toSealing(): TileSendConfig.Sealing {
    val keyId = keyId
    val clipKey = clipKey
    return when {
      mode == "sealed" && keyId != null && clipKey != null ->
        TileSendConfig.Sealing.Sealed(keyId, Base64Url.decode(clipKey))
      mode == "plain" -> TileSendConfig.Sealing.Plain
      else -> TileSendConfig.Sealing.NotReady
    }
  }
}
