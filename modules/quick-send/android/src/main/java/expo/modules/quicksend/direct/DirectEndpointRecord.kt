package expo.modules.quicksend.direct

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.quicksend.Base64Url

class DirectEndpointRecord : Record {
  @Field val deviceId: String = ""
  @Field val addresses: List<String> = emptyList()
  @Field val port: Int = 0
  @Field val certificateSha256: String = ""
  @Field val token: String = ""

  fun toEndpoint() = DirectEndpoint(deviceId, addresses, port, Base64Url.decode(certificateSha256), token)
}
