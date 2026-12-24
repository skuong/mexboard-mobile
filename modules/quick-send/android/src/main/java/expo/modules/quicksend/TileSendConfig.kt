package expo.modules.quicksend

import org.json.JSONObject

/**
 * What the Send clipboard tile needs to send a clip by itself. The app saves
 * it while it runs, so the tile never has to start React Native.
 */
data class TileSendConfig(
  val serverUrl: String,
  val sessionToken: String,
  val deviceId: String,
  val sealing: Sealing,
) {
  sealed interface Sealing {
    /** End-to-end encryption is on and this phone holds the account's key. */
    data class Sealed(val keyId: String, val clipKey: ByteArray) : Sealing

    /** The user turned encryption off on this phone. */
    data object Plain : Sealing

    /** Encryption is on but this phone has no usable key, such as while it waits for approval. */
    data object NotReady : Sealing
  }

  fun toJson(): String = JSONObject()
    .put("serverUrl", serverUrl)
    .put("sessionToken", sessionToken)
    .put("deviceId", deviceId)
    .put("sealing", sealingToJson())
    .toString()

  private fun sealingToJson(): JSONObject = when (sealing) {
    is Sealing.Sealed -> JSONObject()
      .put("mode", "sealed")
      .put("keyId", sealing.keyId)
      .put("clipKey", Base64Url.encode(sealing.clipKey))
    Sealing.Plain -> JSONObject().put("mode", "plain")
    Sealing.NotReady -> JSONObject().put("mode", "not-ready")
  }

  companion object {
    fun fromJson(json: String): TileSendConfig {
      val config = JSONObject(json)
      return TileSendConfig(
        serverUrl = config.getString("serverUrl"),
        sessionToken = config.getString("sessionToken"),
        deviceId = config.getString("deviceId"),
        sealing = sealingFromJson(config.getJSONObject("sealing")),
      )
    }

    private fun sealingFromJson(sealing: JSONObject): Sealing = when (sealing.getString("mode")) {
      "sealed" -> Sealing.Sealed(sealing.getString("keyId"), Base64Url.decode(sealing.getString("clipKey")))
      "plain" -> Sealing.Plain
      else -> Sealing.NotReady
    }
  }
}
