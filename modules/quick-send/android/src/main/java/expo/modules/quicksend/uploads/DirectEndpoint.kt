package expo.modules.quicksend.uploads

class DirectEndpoint(
  val deviceId: String,
  val addresses: List<String>,
  val port: Int,
  val certificateSha256: ByteArray,
  val token: String,
)
